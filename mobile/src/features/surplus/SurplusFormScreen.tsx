import { uuid } from 'expo';
import * as Picker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BackButton } from '@/ui/BackButton';
import { AppText, Button, Field, Screen } from '@/ui';
import { themedStyles, useTheme } from '@/ui/ThemeProvider';
import { publishDonation } from './donations';
import { ExpiryDateSelector, formatExpiryDate } from './ExpiryDateSelector';

const voiceSamples = {
  prepared: { name: 'Rice and vegetable curry', quantity: '15', text: 'Fifteen portions of rice and vegetable curry.' },
  packaged: { name: 'Canned chickpeas', quantity: '12 cans', text: 'Twelve unopened cans of chickpeas.' },
};

const wholeNumber = /^[0-9]*$/;
type Step = 'photo' | 'checking' | 'pass' | 'fail' | 'details';

function createListingId() {
  if (Platform.OS !== 'web' || typeof globalThis.crypto?.randomUUID === 'function') return uuid.v4();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function SurplusFormScreen({ type }: { type: 'packaged' | 'prepared' }) {
  const router = useRouter();
  const s = useStyles();
  const { colors } = useTheme();
  const prepared = type === 'prepared';
  const [photoUri, setPhotoUri] = useState<string>();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(prepared ? '1' : '');
  const [location, setLocation] = useState('');
  const [preparationTime, setPreparationTime] = useState('');
  const [expiryDate, setExpiryDate] = useState<Date>();
  const [description, setDescription] = useState('');
  const [storageNotes, setStorageNotes] = useState('');
  const [goodFor, setGoodFor] = useState('3');
  const [goodForUnit, setGoodForUnit] = useState<'hours' | 'minutes'>('hours');
  const [voicePreview, setVoicePreview] = useState<string>();
  const [listening, setListening] = useState(false);
  const voiceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [step, setStep] = useState<Step>('photo');
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const listingId = useRef<string | undefined>(undefined);
  const sample = voiceSamples[type];
  const timeValid = prepared
    ? /^(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:0?[1-9]|1[0-2]):[0-5]\d\s*[ap]m)$/i.test(preparationTime.trim())
    : !!expiryDate;
  const count = Number(/^(\d+(?:\.\d+)?)(?:\s+\S.*)?$/.exec(quantity.trim())?.[1]);
  const quantityValid = count > 0 && (prepared ? wholeNumber.test(quantity) && Number.isSafeInteger(count) : Number.isFinite(count));
  const windowValid = !prepared || (wholeNumber.test(goodFor) && Number.isSafeInteger(Number(goodFor)) && Number(goodFor) > 0);
  const title = prepared ? 'Prepared Food' : 'Packaged Food';
  useEffect(() => () => clearTimeout(voiceTimer.current), []);

  async function choosePhoto() {
    if (pickingPhoto) return;
    setPickingPhoto(true);
    try {
      const result = await Picker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.35,
        base64: true,
      });
      if (!result.canceled) {
        const asset = result.assets[0];
        const photo = asset.base64 ? 'data:image/jpeg;base64,' + asset.base64 : asset.uri;
        if (!photo.startsWith('data:') || photo.length > 600_000) {
          setError('Choose a smaller photo to run the verification.');
          return;
        }
        setPhotoUri(photo);
        setError('');
        setStep('checking');
      }
    } catch {
      setError('Could not open your photos. Please try again.');
    } finally {
      setPickingPhoto(false);
    }
  }

  function useVoice() {
    if (voiceTimer.current !== undefined) return;
    setListening(true);
    setVoicePreview(undefined);
    setError('');
    voiceTimer.current = setTimeout(() => {
      voiceTimer.current = undefined;
      setVoicePreview(sample.text);
      setListening(false);
    }, 1400);
  }

  async function confirmListing() {
    if (step !== 'details' || !photoUri || savingRef.current) return;
    setShowValidation(true);
    if (!name.trim() || !location.trim() || !timeValid || !quantityValid || !windowValid) {
      setError('Check the highlighted fields above to continue.');
      return;
    }
    const savedQuantity = prepared ? count + (count === 1 ? ' portion' : ' portions') : quantity.trim();
    const duration = Number(goodFor);
    const durationUnit = duration === 1 ? goodForUnit.slice(0, -1) : goodForUnit;
    const until = prepared ? `Good for ${duration} ${durationUnit}` : expiryDate ? formatExpiryDate(expiryDate) : '';
    savingRef.current = true;
    setSaving(true);
    setError('');
    try {
      listingId.current ??= createListingId();
      await publishDonation({
        id: listingId.current,
        name: name.trim(),
        quantity: savedQuantity,
        kind: prepared ? 'Prepared meals' : 'Packaged food',
        location: location.trim(),
        until,
        preparedAt: prepared ? preparationTime.trim() : undefined,
        description: description.trim() || undefined,
        storageNotes: storageNotes.trim() || undefined,
        photo: photoUri,
        date: new Date().toLocaleDateString(),
      });
    } catch {
      setError('Could not save the listing. Try again or choose a smaller photo.');
      return;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
    router.replace({
      pathname: '/completion',
      params: { role: 'donor', donation: 'confirmed', name: name.trim(), quantity: savedQuantity, type },
    });
  }

  const required = (value: string) => showValidation && !value.trim() ? 'Required' : undefined;

  if (step === 'checking' || step === 'pass' || step === 'fail') {
    const result = step === 'pass' ? 'Check passed' : step === 'fail' ? 'Check failed' : 'Checking food photo…';
    return (
      <Screen key={step}>
        <BackButton label="Back to photo" onPress={() => { setError(''); setStep('photo'); }} />
        <AppText role="pageHeading" tone="brand" accessibilityRole="header">AI quality check</AppText>
        {photoUri && <Image source={{ uri: photoUri }} resizeMode="contain" style={s.verificationPhoto} accessibilityLabel="Food photo under review" />}
        <View style={s.aiCard}>
          {step === 'checking' && <ActivityIndicator color={colors.primaryText} />}
          <AppText role="subheading" tone={step === 'fail' ? 'danger' : 'brand'} accessibilityLiveRegion="polite">{result}</AppText>
          <AppText role="secondaryBody" tone="muted">
            {step === 'pass' ? 'You can now enter and review the listing details.'
              : step === 'fail' ? 'Choose a clearer photo of the food or its label and try again.'
                : 'Choose a simulated result for this photo.'}
          </AppText>
        </View>
        <AppText role="caption" tone="muted">This is a simulated photo check. Review the food details before publishing.</AppText>
        {step === 'checking' && (
          <>
            <Button variant="outlined" onPress={() => setStep('pass')}>Simulate pass</Button>
            <Button variant="outlined" onPress={() => setStep('fail')}>Simulate fail</Button>
          </>
        )}
        {step === 'pass' && <Button onPress={() => setStep('details')}>Enter listing details</Button>}
        {step === 'fail' && <Button disabled={pickingPhoto} onPress={choosePhoto}>Choose another photo</Button>}
        {!!error && <AppText role="secondaryBody" tone="danger" accessibilityLiveRegion="polite">{error}</AppText>}
      </Screen>
    );
  }

  return (
    <Screen key={step}>
      <BackButton onPress={() => {
        if (saving) return;
        setError('');
        if (step === 'details') setStep('photo');
        else if (router.canGoBack()) router.back();
        else router.replace('/surplus');
      }} />
      <AppText role="pageHeading" tone="brand" accessibilityRole="header">
        {title}
      </AppText>

      <View style={s.uploadRow}>
        <View style={s.uploadLabel}>
          <View style={s.cameraIcon}>
            <AppText tone="brand" role="subheading">▣</AppText>
          </View>
          <View style={s.uploadCopy}>
            <AppText role="secondaryBody" tone="brand">Food photo</AppText>
            <AppText role="caption" tone="muted">
              {prepared ? 'Show the meal and its packaging.' : 'Show the label and expiry date.'}
            </AppText>
          </View>
        </View>
        {photoUri ? (
          <View>
            <Pressable accessibilityRole="button" accessibilityLabel="Change food photo" disabled={pickingPhoto || saving} onPress={choosePhoto}>
              <Image source={{ uri: photoUri }} resizeMode="cover" style={s.photoThumb} accessibilityLabel="Selected food photo" />
            </Pressable>
          </View>
        ) : (
          <Button variant="outlined" disabled={pickingPhoto} onPress={choosePhoto}>Upload photo</Button>
        )}
      </View>
      {step === 'photo' && photoUri && <Button onPress={() => { setError(''); setStep('checking'); }}>Verify photo</Button>}

      {step === 'details' && (
        <>
          <AppText role="subheading">Food details</AppText>
          <View style={s.row}>
            <View style={s.fieldHalf}>
              <Field
                label="Food name"
                error={required(name)}
                value={name}
                onChangeText={setName}
                placeholder={prepared ? 'Rice & veggie curry' : 'Canned chickpeas'}
              />
            </View>
            {!prepared && <View style={s.fieldHalf}>
              <Field
                label="Quantity (e.g. cans or packs)"
                error={showValidation && !quantityValid ? 'Enter a positive quantity, such as 12 cans or 1.5 kg.' : undefined}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="12 cans"
              />
            </View>}
          </View>
          {prepared ? (
            <>
              <View style={s.stepper}>
                <View style={s.fieldHalf}>
                  <Field label="Number of portions" inputMode="numeric" keyboardType="number-pad" maxLength={16}
                    value={quantity} onChangeText={(value) => { if (wholeNumber.test(value)) setQuantity(value); }}
                    error={showValidation && !quantityValid ? 'Enter a positive whole number.' : undefined} />
                </View>
                <Button variant="outlined" accessibilityLabel="Decrease portions" disabled={!(count > 1)}
                  onPress={() => setQuantity(String(count - 1))}>−</Button>
                <Button variant="outlined" accessibilityLabel="Increase portions" disabled={count >= Number.MAX_SAFE_INTEGER}
                  onPress={() => setQuantity(String((Number.isSafeInteger(count) ? count : 0) + 1))}>+</Button>
              </View>
              <Field label="Preparation time" error={showValidation && !timeValid ? 'Use a time such as 8:30 PM or 20:30.' : undefined}
                value={preparationTime} onChangeText={setPreparationTime} placeholder="8:30 PM" />
              <Field label="Good for" inputMode="numeric" keyboardType="number-pad" maxLength={16}
                error={showValidation && !windowValid ? 'Enter a positive whole number.' : undefined}
                value={goodFor} onChangeText={(value) => { if (wholeNumber.test(value)) setGoodFor(value); }} />
              <View style={s.row} accessibilityRole="radiogroup" accessibilityLabel="Duration unit">
                {(['hours', 'minutes'] as const).map(unit => (
                  <Pressable key={unit} accessibilityRole="radio" accessibilityState={{ checked: goodForUnit === unit }}
                    accessibilityLabel={unit} onPress={() => setGoodForUnit(unit)} style={[s.unit, goodForUnit === unit && s.selectedUnit]}>
                    <AppText role="secondaryBody">{unit === 'hours' ? 'Hours' : 'Minutes'}</AppText>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <>
              <ExpiryDateSelector value={expiryDate} onChange={setExpiryDate} error={showValidation && !expiryDate ? 'Select an expiry date.' : undefined} />
              <Field label="Food description" value={description} onChangeText={setDescription} placeholder="Unopened 400 g cans." />
        </>
      )}
      {prepared ? (
        <View style={s.row}>
          <View style={s.fieldHalf}>
            <Field label="Food description" value={description} onChangeText={setDescription} placeholder="Mild vegetable curry" />
          </View>
          <View style={s.fieldHalf}>
            <Field label="Ingredients" value={storageNotes} onChangeText={setStorageNotes} placeholder="Rice, peas, carrots" />
          </View>
        </View>
      ) : (
        <Field
          label="Storage notes (optional)"
          value={storageNotes}
          onChangeText={setStorageNotes}
          placeholder="Keep cool and dry."
        />
      )}
      <Field label="Pickup location" error={required(location)} value={location} onChangeText={setLocation} />

      <View style={s.voiceHeading}>
        <AppText role="subheading">♩ Voice input</AppText>
        <Button variant="outlined" disabled={listening} onPress={useVoice}>Record voice</Button>
      </View>
      {listening ? (
        <View style={s.aiCard}>
          <ActivityIndicator color={colors.primaryText} />
          <AppText tone="brand" accessibilityLiveRegion="polite">Listening…</AppText>
          <AppText role="caption" tone="muted">Voice input preview</AppText>
        </View>
      ) : voicePreview !== undefined ? <View style={s.transcript}>
        <AppText role="caption" tone="muted">Transcription preview (editable)</AppText>
        <TextInput
          accessibilityLabel="Voice transcription preview"
          value={voicePreview}
          onChangeText={setVoicePreview}
          placeholder={prepared ? 'Record the meal details.' : 'Record the package details.'}
          placeholderTextColor={colors.mutedOlive}
          style={s.transcriptInput}
          multiline
        />
        <Button variant="outlined" disabled={!voicePreview.trim()} onPress={() => {
          if (voicePreview === sample.text) {
            setName(current => current || sample.name);
            setQuantity(current => (!current || (prepared && current === '1')) ? sample.quantity : current);
          }
          setDescription(voicePreview.trim());
        }}>Use voice details</Button>
      </View> : null}
        </>
      )}

      {error ? <AppText role="secondaryBody" tone="danger" accessibilityLiveRegion="polite">{error}</AppText> : null}
      <View style={s.actions}>
        <Button disabled={saving} variant="softNeutral" onPress={() => router.replace('/surplus')}>Discard</Button>
      </View>
      {step === 'details' && <Button disabled={saving || listening || pickingPhoto} onPress={confirmListing}>
        {saving ? 'Saving…' : 'Save listing'}
      </Button>}
    </Screen>
  );
}

const useStyles = themedStyles(palette => StyleSheet.create({
  uploadRow: {
    minHeight: 88, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed',
    borderColor: palette.uploadBorder, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 12, gap: 8,
  },
  uploadLabel: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  cameraIcon: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  uploadCopy: { flex: 1, gap: 2 },
  photoThumb: { width: 72, height: 72, borderRadius: 8 },
  verificationPhoto: { width: '100%', height: 220, borderRadius: 12, backgroundColor: palette.softNeutral },
  row: { flexDirection: 'row', gap: 12 },
  stepper: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  unit: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: palette.cardBorder, borderRadius: 12 },
  selectedUnit: { backgroundColor: palette.mint, borderColor: palette.mintBorder },
  fieldHalf: { flex: 1 },
  voiceHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  transcript: { gap: 6 },
  transcriptInput: {
    minHeight: 72, borderRadius: 12, borderWidth: 1, borderColor: palette.cardBorder,
    backgroundColor: palette.surface, color: palette.tealInk, padding: 12,
  },
  aiCard: {
    borderRadius: 12, backgroundColor: palette.cream, padding: 16, gap: 4,
  },
  actions: { flexDirection: 'row', gap: 12 },
}));
