import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { enterRolePreview } from '@/shared/recipientSession';
import { Button, Card } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';
import { isRole, roleLabels, roles, type Role } from '@/shared/roles';

const actions: Record<Role, { href: Href; label: string }[]> = {
  donor: [{ href: '/surplus', label: 'Add surplus' }],
  volunteer: [{ href: '/volunteer', label: 'Find food runs' }],
  recipient: [{ href: '/recipient', label: 'View meal and delivery' }],
};

export function HomeScreen() {
  const router = useRouter();
  return (
    <ScreenHeading title="Preview a role">
      <Card tone="warm">
        {roles.map((role) => (
          <Button key={role} variant="outlined" onPress={() => { enterRolePreview(role); router.push({
            pathname: '/home/[role]', params: { role },
          }); }}>
            {roleLabels[role]}
          </Button>
        ))}
      </Card>
      <Button variant="ghost" onPress={() => router.push('/account')}>Onboarding preview</Button>
    </ScreenHeading>
  );
}

export function RoleHomeScreen() {
  const { role } = useLocalSearchParams<{ role: string }>();
  const router = useRouter();
  if (!isRole(role)) return <Redirect href="/home" />;

  return (
    <ScreenHeading title={roleLabels[role] + ' home'}>
      {actions[role].map(({ href, label }) => (
        <Button key={label} onPress={() => { enterRolePreview(role); router.push(href); }}>{label}</Button>
      ))}
      <Button variant="outlined" onPress={() => router.push({
        pathname: '/completion', params: { role, order: 'KB-2047' },
      })}>View completed order</Button>
      <Button variant="outlined" onPress={() => router.push('/food-map')}>Food map</Button>
      <Button variant="ghost" onPress={() => router.replace('/home')}>Switch role preview</Button>
    </ScreenHeading>
  );
}
