import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export type Donation = {
  id: string;
  name: string;
  kind: string;
  quantity: string;
  location: string;
  until: string;
  preparedAt?: string;
  description?: string;
  storageNotes?: string;
  photo?: string;
  date: string;
};
const key = 'kindbite.donor.listings.v1';
type StoredDonation = Donation & { photoKey?: string };
let writes = Promise.resolve();

async function readRows(): Promise<StoredDonation[]> {
  return JSON.parse((await AsyncStorage.getItem(key)) ?? '[]');
}

async function readDonations(): Promise<Donation[]> {
  const rows = await readRows();
  return Promise.all(rows.map(async ({ photoKey, ...row }) => ({
    ...row,
    photo: photoKey ? (await AsyncStorage.getItem(photoKey).catch(() => null)) ?? row.photo : row.photo,
  })));
}

export function publishDonation({ photo, ...item }: Donation) {
  const task = writes.then(async () => {
    const rows = await readRows();
    if (rows.some(row => row.id === item.id)) return;
    const photoKey = photo ? key + '.photo.' + item.id : undefined;
    if (photo && photoKey) await AsyncStorage.setItem(photoKey, photo);
    try {
      await AsyncStorage.setItem(key, JSON.stringify([{ ...item, photoKey }, ...rows]));
    } catch (error) {
      if (photoKey) await AsyncStorage.removeItem(photoKey).catch(() => {});
      throw error;
    }
  });
  writes = task.catch(() => {});
  return task;
}

export function useDonations() {
  const [rows, setRows] = useState<Donation[]>([]);
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    let active = true;
    readDonations().then(items => {
      if (active) {
        setRows(items);
        setError('');
      }
    }).catch(() => {
      if (active) setError('Could not load donation history.');
    });
    return () => { active = false; };
  }, []));
  return { rows, error };
}
