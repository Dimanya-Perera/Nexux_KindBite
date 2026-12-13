import { useRouter } from 'expo-router';
import { AppText, Button, Card } from '@/ui';
import { getPreviewMeal } from '@/shared/previewMeals';
import { useRecipientSession } from '@/shared/recipientSession';
import { CommunityScreen } from './CommunityScreen';

const SAMPLE_NOTIFICATIONS = [
  {
    id: 'nearby-meal',
    title: 'Fresh surplus nearby',
    body: '3 portions of Rice & Curry available in Colombo 3 until 8:30 PM.',
    time: '10m ago',
  },
  {
    id: 'coins-earned',
    title: 'Kindness Coins earned',
    body: 'You received +20 Kindness Coins for completing your recent food rescue.',
    time: '2h ago',
  },
  {
    id: 'safety-tip',
    title: 'Food safety reminder',
    body: 'Remember to complete the volunteer freshness check before scanning pickup QR.',
    time: 'Yesterday',
  },
  {
    id: 'weekly-impact',
    title: 'Weekly community impact',
    body: 'Colombo neighbours saved 48 meals from waste this week. Keep it up!',
    time: '2d ago',
  },
];

export function NotificationsScreen() {
  const router = useRouter();
  const { ready, error, role, claim } = useRecipientSession();
  const visible = claim && (role !== 'volunteer' || claim.method === 'delivery');
  const completed = claim?.status === 'delivered';
  const activeRoute = role === 'recipient'
    ? '/recipient/accepted'
    : role === 'volunteer' ? '/volunteer-handover' : '/surplus/handover';

  return (
    <CommunityScreen title="Notifications">
      {!ready ? <AppText>{error || 'Loading notifications…'}</AppText> : visible ? (
        <Card tone="warm">
          <AppText role="subheading">
            {completed ? 'Handover confirmed'
              : claim.status === 'picked-up' ? 'Meal on the way'
              : claim.status === 'accepted' ? 'Volunteer accepted the delivery'
              : claim.method === 'pickup' ? 'Meal reserved' : 'Delivery requested'}
          </AppText>
          <AppText>{getPreviewMeal(claim.mealId).name}</AppText>
          {(completed || role !== 'donor' || claim.status !== 'picked-up') && (
            <Button variant="outlined" onPress={() => router.push(completed
              ? { pathname: '/completion', params: { order: claim.id, role } }
              : activeRoute)}>
              {completed ? 'View receipt' : 'View order'}
            </Button>
          )}
        </Card>
      ) : null}

      {SAMPLE_NOTIFICATIONS.map(item => (
        <Card key={item.id}>
          <AppText role="subheading">{item.title}</AppText>
          <AppText tone="muted">{item.body}</AppText>
          <AppText role="caption" tone="muted">{item.time}</AppText>
        </Card>
      ))}
    </CommunityScreen>
  );
}
