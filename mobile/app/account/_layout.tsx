import { Stack, useRouter } from 'expo-router';
import { BackButton } from '@/ui/BackButton';
import { useTheme } from '@/ui/ThemeProvider';

export default function AccountLayout() {
  const router = useRouter();
  const { colors } = useTheme();
  return <Stack screenOptions={{
    title: 'KindBite',
    headerTintColor: colors.primaryText,
    headerStyle: { backgroundColor: colors.surface },
    contentStyle: { backgroundColor: colors.surface },
    headerBackVisible: false,
    headerLeft: () => router.canGoBack() ? <BackButton onPress={() => router.back()} /> : null,
  }} />;
}
