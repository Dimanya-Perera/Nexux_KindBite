import { useRouter } from 'expo-router';
import { Button } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';

export function VolunteerScreen() {
  const router = useRouter();
  return (
    <ScreenHeading title="Volunteer missions">
      <Button variant="outlined" onPress={() => router.push('/food-map')}>Open food map</Button>
    </ScreenHeading>
  );
}
