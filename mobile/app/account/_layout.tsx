import { Stack } from 'expo-router';
import { palette } from '@/ui/theme';

export default function AccountLayout() {
  return <Stack screenOptions={{ title: 'KindBite', headerTintColor: palette.forest }} />;
}
