import { useRouter } from 'expo-router';
import { Button } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';

export function RecipientScreen() {
  const router = useRouter();
  return (
    <ScreenHeading title="Meal and delivery">
      <Button variant="outlined" onPress={() => router.push('/food-map')}>Find food</Button>
      <Button variant="outlined" onPress={() => router.push('/completion')}>Order completion preview</Button>
    </ScreenHeading>
  );
}
