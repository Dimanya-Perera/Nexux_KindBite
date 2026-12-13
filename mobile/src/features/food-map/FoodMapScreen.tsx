import { useState } from 'react';
import { useRouter } from 'expo-router';
import { AppText, Button, Card } from '@/ui';
import { ScreenHeading } from '@/ui/ScreenHeading';
import { previewMeals, type PreviewMeal } from '@/shared/previewMeals';
import { useRecipientSession } from '@/shared/recipientSession';
import { ExpandedHomeMap, HomeMapPreview } from '../home/HomeMap';

export function FoodMapScreen() {
  const router = useRouter();
  const { role } = useRecipientSession();
  const [expanded, setExpanded] = useState(false);

  function selectMeal(meal: PreviewMeal) {
    setExpanded(false);
    if (role === 'volunteer') {
      router.push({ pathname: '/volunteer', params: { mission: meal.id } });
    } else if (role === 'recipient') {
      router.push({ pathname: '/recipient', params: { meal: meal.id } });
    }
  }

  return (
    <ScreenHeading title="Food map">
      <HomeMapPreview variant={role} onOpen={() => setExpanded(true)} />
      {role !== 'donor' && previewMeals.map((meal) => (
        <Card key={meal.id}>
          <AppText role="subheading">{meal.name}</AppText>
          <AppText tone="muted">{meal.donor} · {meal.distance}</AppText>
          <AppText>{meal.quantity}</AppText>
          <Button variant="outlined" onPress={() => selectMeal(meal)}>
            {role === 'recipient' ? 'View meal details' : 'View mission'}
          </Button>
        </Card>
      ))}
      {expanded && (
        <ExpandedHomeMap variant={role} onClose={() => setExpanded(false)}
          onMission={role === 'donor' ? undefined : selectMeal} />
      )}
    </ScreenHeading>
  );
}
