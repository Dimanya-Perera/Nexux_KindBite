import { useRouter } from 'expo-router';
import { Button } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';

export function MenuScreen() {
  const router = useRouter();
  return (
    <ScreenHeading title="Menu">
      <Button variant="softNeutral" onPress={() => router.push('/community/settings')}>Settings</Button>
      <Button variant="softNeutral" onPress={() => router.push('/community/support')}>Help and support</Button>
      <Button variant="softNeutral" onPress={() => router.push('/account')}>Onboarding preview</Button>
    </ScreenHeading>
  );
}
