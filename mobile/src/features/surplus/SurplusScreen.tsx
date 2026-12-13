import { randomUUID } from 'expo-crypto';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image } from 'react-native';
import { AppText, Button, Card, Field } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';
import { publishDonation } from './donations';

export function SurplusScreen() {
  const router = useRouter();
  const [kind, setKind] = useState('Prepared meals');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [until, setUntil] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [review, setReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const deadline = kind === 'Prepared meals' ? 'Usable until' : 'Expiry date';
  const home = () => router.dismissTo('/home/donor');

  async function pickPhoto() {
    try {
      const result = await launchImageLibraryAsync({ quality: 0.5, base64: true });
      if (!result.canceled) {
        const asset = result.assets[0];
        setPhoto(asset.base64 ? 'data:image/jpeg;base64,' + asset.base64 : asset.uri);
        setError('');
      }
    } catch {
      setError('Could not open the photo. Try again.');
    }
  }

  async function submit() {
    if (saving) return;
    setSaving(true);
    try {
      await publishDonation({
        id: randomUUID(), name: name.trim(), quantity: quantity.trim(), kind,
        location: location.trim(), until: until.trim(), photo, date: new Date().toLocaleDateString(),
      });
      router.replace('/surplus/history');
    } catch {
      setError('Could not save the listing. Try again.');
      setSaving(false);
    }
  }

  return (
    <ScreenHeading title={review ? 'Review donation' : 'Add Surplus Food'}>
      {photo && <Image source={{ uri: photo }} style={{ width: '100%', height: 160 }} />}
      {review ? (
        <>
          <Card>
            <AppText role="subheading">{name}</AppText>
            <AppText>{kind} · {quantity}</AppText>
            <AppText>{location}</AppText>
            <AppText>{deadline} · {until}</AppText>
          </Card>
          <Button disabled={saving} onPress={submit}>Confirm listing</Button>
          <Button disabled={saving} variant="outlined" onPress={() => setReview(false)}>Edit details</Button>
        </>
      ) : (
        <>
          {['Prepared meals', 'Packaged food'].map(type => (
            <Button key={type} variant={kind === type ? 'vibrant' : 'outlined'} onPress={() => {
              if (type !== kind) setUntil('');
              setKind(type);
            }}>{type}</Button>
          ))}
          <Button variant="outlined" onPress={pickPhoto}>{photo ? 'Change photo' : 'Add photo'}</Button>
          <Field label="Food name" value={name} onChangeText={setName} />
          <Field label="Quantity" value={quantity} onChangeText={setQuantity} />
          <Field label="Pickup location" value={location} onChangeText={setLocation} />
          <Field label={deadline} value={until} onChangeText={setUntil} />
          <Button onPress={() => {
            if (![name, quantity, location, until].every(value => value.trim())) {
              setError('Complete all four fields before reviewing.');
              return;
            }
            setError('');
            setReview(true);
          }}>Review donation</Button>
        </>
      )}
      {!!error && <AppText tone="danger">{error}</AppText>}
      <Button variant="ghost" disabled={saving} onPress={home}>Discard</Button>
    </ScreenHeading>
  );
}
