import { uuid } from 'expo';
import * as Picker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/ui/BackButton';
import { AppText, Button, Field, Screen } from '@/ui';
import { themedStyles, useTheme } from '@/ui/ThemeProvider';
import { publishDonation } from './donations';

const voiceSamples = {
  prepared: { name: 'Rice and vegetable curry', quantity: '15 portions', text: 'Fifteen portions of rice and vegetable curry.' },
  packaged: { name: 'Canned chickpeas', quantity: '12 cans', text: 'Twelve unopened cans of chickpeas.' },
};

function validExpiry(value: string) {
  const match = /^(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:\s+(\d{4}))?$/i.exec(value.trim());
  if (!match) return false;
  const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(match[2].toLowerCase());
  const day = Number(match[1]);
  return day > 0 && day <= new Date(Number(match[3] ?? new Date().getFullYear()), month + 1, 0).getDate();
}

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
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [expiryOrPreparation, setExpiryOrPreparation] = useState('');
  const [description, setDescription] = useState('');
  const [storageNotes, setStorageNotes] = useState('');
  const [goodFor, setGoodFor] = useState('3 hours');
  const [voicePreview, setVoicePreview] = useState<string>();
  const [listening, setListening] = useState(false);
  const voiceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [quality, setQuality] = useState<'checking' | 'pass' | 'fail'>();
  const [showValidation, setShowValidation] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const listingId = useRef<string | undefined>(undefined);
  const sample = voiceSamples[type];
  const timeValid = prepared
    ? /^(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:0?[1-9]|1[0-2]):[0-5]\d\s*[ap]m)$/i.test(expiryOrPreparation.trim())
    : validExpiry(expiryOrPreparation);
  const count = Number(/^(\d+(?:\.\d+)?)(?:\s+\S.*)?$/.exec(quantity.trim())?.[1]);
  const quantityValid = Number.isFinite(count) && count > 0 && (!prepared || Number.isInteger(count));
  const windowValid = !prepared || /^[1-9]\d*\s*(?:mins?|minutes?|hrs?|hours?)$/i.test(goodFor.trim());
  useEffect(() => () => clearTimeout(voiceTimer.current), []);

  async function choosePhoto() {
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
          setError('Choose a smaller photo or continue without one.');
          return;
        }
        setPhotoUri(photo);
        setError('');
      }
    } catch {
      setError('Could not open your photos. Please try again.');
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

  function checkListing() {
    setShowValidation(true);
    if (!name.trim() || !location.trim() || !timeValid || !quantityValid || !windowValid) {
      setError('Check the highlighted fields above to continue.');
      return;
    }
    setError('');
    setQuality('checking');
  }

  async function confirmListing() {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError('');
    try {
      listingId.current ??= createListingId();
      await publishDonation({
        id: listingId.current,
        name: name.trim(),
        quantity: quantity.trim(),
        kind: prepared ? 'Prepared meals' : 'Packaged food',
        location: location.trim(),
        until: prepared ? `Good for ${goodFor.trim()}` : expiryOrPreparation.trim(),
        preparedAt: prepared ? expiryOrPreparation.trim() : undefined,
        description: description.trim() || undefined,
        storageNotes: storageNotes.trim() || undefined,
        photo: photoUri,
        date: new Date().toLocaleDateString(),
      });
    } catch {
      setError(photoUri ? 'Could not save the listing. Try again or edit it to remove the photo.' : 'Could not save the listing. Try again.');
      return;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
    setQuality(undefined);
    router.replace({
      pathname: '/completion',
      params: { role: 'donor', donation: 'confirmed', name: name.trim(), quantity: quantity.trim(), type },
    });
  }

  const required = (value: string) => showValidation && !value.trim() ? 'Required' : undefined;

  return (
    <Screen>
      <BackButton onPress={() => router.canGoBack() ? router.back() : router.replace('/surplus')} />
      <AppText role="pageHeading" tone="brand" accessibilityRole="header">
        {prepared ? 'Prepared Food' : 'Packaged Food'}
      </AppText>
      <AppText tone="muted">
        {prepared ? 'Add the meal details and a clear photo.' : 'List packaged food'}
      </AppText>
      {!prepared && <AppText role="subheading">List packaged food</AppText>}
      {prepared && <AppText role="subheading">List prepared food</AppText>}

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
            <Pressable accessibilityRole="button" accessibilityLabel="Change food photo" onPress={choosePhoto}>
              <Image source={{ uri: photoUri }} resizeMode="cover" style={s.photoThumb} accessibilityLabel="Selected food photo" />
            </Pressable>
            <Button variant="ghost" onPress={() => setPhotoUri(undefined)}>Remove photo</Button>
          </View>
        ) : (
          <Button variant="outlined" onPress={choosePhoto}>Upload</Button>
        )}
      </View>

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
        <View style={s.fieldHalf}>
          <Field
            label={prepared ? 'Number of portions' : 'Quantity (e.g. cans or packs)'}
            error={showValidation && !quantityValid
              ? prepared ? 'Enter a whole number of portions greater than zero.' : 'Enter a positive quantity, such as 12 cans or 1.5 kg.'
              : undefined}
            value={quantity}
            onChangeText={setQuantity}
            placeholder={prepared ? '15 portions' : '12 cans'}
          />
        </View>
      </View>
      <View style={s.row}>
        {prepared ? (
          <>
            <View style={s.fieldHalf}>
              <Field label="Preparation time" error={showValidation && !timeValid ? 'Use a time such as 8:30 PM or 20:30.' : undefined} value={expiryOrPreparation} onChangeText={setExpiryOrPreparation} placeholder="8:30 PM" />
            </View>
            <View style={s.fieldHalf}>
              <Field label="Good for" error={showValidation && !windowValid ? 'Use a duration such as 3 hours or 30 minutes.' : undefined} value={goodFor} onChangeText={setGoodFor} placeholder="3 hours" />
            </View>
          </>
        ) : (
          <>
            <View style={s.fieldHalf}>
              <Field label="Expiry date" error={showValidation && !timeValid ? 'Use a calendar date such as 15 Mar 2027.' : undefined} value={expiryOrPreparation} onChangeText={setExpiryOrPreparation} placeholder="15 Mar 2027" />
            </View>
            <View style={s.fieldHalf}>
              <Field label="Food description" value={description} onChangeText={setDescription} placeholder="Unopened 400 g cans." />
            </View>
          </>
        )}
      </View>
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
            setQuantity(current => current || sample.quantity);
          }
          setDescription(voicePreview.trim());
        }}>Use voice details</Button>
      </View> : null}

      {error ? <AppText role="secondaryBody" tone="danger" accessibilityLiveRegion="polite">{error}</AppText> : null}
      <View style={s.actions}>
        <Button disabled={saving} variant="softNeutral" onPress={() => router.replace('/surplus')}>Discard</Button>
      </View>
      <Button disabled={saving || listening} onPress={checkListing}>Review and save listing</Button>
      <Modal visible={quality !== undefined} animationType="slide" onRequestClose={() => { if (!saving) setQuality(undefined); }}>
        <SafeAreaView style={s.modal}>
          <Screen>
            <BackButton label="Back to listing" onPress={() => { if (!saving) setQuality(undefined); }} />
            <AppText role="pageHeading" tone="brand" accessibilityRole="header">AI quality check</AppText>
            <AppText role="secondaryBody" tone="muted">This check is simulated and advisory. Review the listing before sharing it.</AppText>
            <View style={s.aiCard}>
              {quality === 'checking' && <ActivityIndicator color={colors.primaryText} />}
              <AppText role="subheading" tone={quality === 'fail' ? 'danger' : 'brand'} accessibilityLiveRegion="polite">
                {quality === 'pass' ? 'Check passed' : quality === 'fail' ? 'Check could not verify the listing' : 'Checking food quality…'}
              </AppText>
              <AppText role="secondaryBody" tone="muted">{name} · {quantity}</AppText>
              {quality === 'fail' && <AppText role="secondaryBody">Review the photo, food details and pickup window before confirming.</AppText>}
            </View>
            {quality === 'checking' ? <>
              <Button variant="outlined" onPress={() => setQuality('pass')}>Simulate pass</Button>
              <Button variant="outlined" onPress={() => setQuality('fail')}>Simulate fail</Button>
            </> : <>
              {!!error && <AppText tone="danger" accessibilityLiveRegion="polite">{error}</AppText>}
              <Button disabled={saving} onPress={confirmListing}>
                {saving ? 'Saving…' : quality === 'fail' ? 'Save after manual review' : 'Save listing'}
              </Button>
              <Button variant="outlined" disabled={saving} onPress={() => setQuality(undefined)}>Edit listing</Button>
              <Button variant="softNeutral" disabled={saving} onPress={() => { setQuality(undefined); router.replace('/surplus'); }}>Discard listing</Button>
            </>}
          </Screen>
        </SafeAreaView>
      </Modal>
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
  row: { flexDirection: 'row', gap: 12 },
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
  modal: { flex: 1, backgroundColor: palette.surface },
}));
