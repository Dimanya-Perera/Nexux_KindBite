import { Stack, useRouter } from 'expo-router';
import { BackButton } from '@/ui/BackButton';
import { palette } from '@/ui/theme';

export default function AccountLayout() {
  const router = useRouter();
  return <Stack screenOptions={{
    title: 'KindBite',
    headerTintColor: palette.forest,
    headerBackVisible: false,
    headerLeft: () => router.canGoBack() ? <BackButton onPress={() => router.back()} /> : null,
  }} />;
}
