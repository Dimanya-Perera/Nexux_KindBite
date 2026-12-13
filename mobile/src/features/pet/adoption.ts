import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useRecipientSession } from '@/shared/recipientSession';

export const pets = [
  { companion: 'Milo', portrait: require('../home/assets/milo.png') },
  { companion: 'Bunny', portrait: require('../home/assets/bunny.png') },
  { companion: 'Pengu', portrait: require('../home/assets/pengu.png') },
];
const key = 'kindbite.recipient.companion.v1';
export const adopt = (name: string) => AsyncStorage.setItem(key, name);

export function useAdoptedPet() {
  const [pet, setPet] = useState<(typeof pets)[number]>();
  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem(key).then(name => {
      if (active) setPet(pets.find(item => item.companion === name));
    }).catch(() => {});
    return () => { active = false; };
  }, []));
  return pet;
}

export function useCompanion() {
  const adopted = useAdoptedPet();
  const { role } = useRecipientSession();
  if (role === 'volunteer') return pets[1];
  if (role === 'donor') return pets[2];
  return adopted ?? pets[0];
}
