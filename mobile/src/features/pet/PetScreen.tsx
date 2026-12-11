import { useRouter } from 'expo-router';
import { Button } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';

export function PetScreen() {
  const router = useRouter();
  return (
    <ScreenHeading title="Pet">
      <Button variant="forest" onPress={() => router.push('/pet/shop')}>Pet shop</Button>
    </ScreenHeading>
  );
}
