import { useRouter } from 'expo-router';
import { AppText, Button, Card } from '@/ui';
import { useTheme } from '@/ui/ThemeProvider';
import { CommunityScreen } from './CommunityScreen';

export function SettingsScreen() {
  const router = useRouter();
  const { isDark, toggle } = useTheme();

  return (
    <CommunityScreen title="Settings">
      <Card>
        <AppText role="subheading">Appearance</AppText>
        <AppText tone="muted">{isDark ? 'Dark mode is on' : 'Light mode is on'}</AppText>
        <Button variant="outlined" onPress={toggle}>
          {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        </Button>
      </Card>
      <Card>
        <AppText role="subheading">Account</AppText>
        <Button variant="outlined" onPress={() => router.push('/profile')}>Profile and privacy</Button>
      </Card>
      <Card>
        <AppText role="subheading">Support</AppText>
        <Button variant="outlined" onPress={() => router.push('/community/support')}>Help and Support</Button>
      </Card>
    </CommunityScreen>
  );
}
