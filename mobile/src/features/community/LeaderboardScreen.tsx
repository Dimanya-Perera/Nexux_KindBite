import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, Card } from '@/ui';
import { roles, roleLabels, type Role } from '@/shared/roles';
import { useRecipientSession } from '@/shared/recipientSession';
import { useWallet } from '@/shared/wallet';
import { CommunityScreen } from './CommunityScreen';

const rankings: Record<Role, readonly string[]> = {
  donor: ['Neighbourhood Pantry', 'Garden Kitchen', 'Park Café', 'Community Table'],
  volunteer: ['Weekday Riders', 'Colombo Food Crew', 'The Pickup Team', 'Park Road Riders'],
  recipient: ['Recipient 24', 'Recipient 18', 'Recipient 36', 'Recipient 12'],
};
const samplePoints = [1850, 1610, 1475, 910];

export function LeaderboardScreen() {
  const { role } = useRecipientSession();
  const [selected, setSelected] = useState<Role>();
  const activeRole = selected ?? role;
  const wallet = useWallet();
  const standings = rankings[activeRole].map((name, index) => ({ name, coins: samplePoints[index], you: false }));
  if (activeRole === role && wallet.ready) {
    standings.push({ name: 'You', coins: wallet.coins, you: true });
    standings.sort((a, b) => b.coins - a.coins);
  }

  return (
    <CommunityScreen title="Leaderboard">
      <AppText tone="muted">Preview rankings by Kindness Coins</AppText>
      <View style={styles.row}>
        {roles.map((item) => (
          <View style={styles.tab} key={item}>
            <Button variant={item === activeRole ? 'mintToggle' : 'outlined'} onPress={() => setSelected(item)}>
              {roleLabels[item]}
            </Button>
          </View>
        ))}
      </View>
      <View style={styles.row}>
        {[1, 0, 2].map((index) => {
          const entry = standings[index];
          return (
            <View key={entry.name} style={[styles.tab, index !== 0 && styles.lower]}>
              <Card tone={index === 0 ? 'warm' : 'default'}>
                <AppText role="sectionHeading" tone="brand">{index + 1}</AppText>
                <AppText>{entry.name}</AppText>
                <AppText role="caption">{entry.coins.toLocaleString()} coins</AppText>
              </Card>
            </View>
          );
        })}
      </View>
      <AppText role="sectionHeading">Rankings</AppText>
      {standings.map((entry, index) => (
        <Card key={entry.name} tone={entry.you ? 'warm' : 'default'}>
          <View style={styles.line}>
            <View style={styles.name}>
              <AppText>{index + 1}. {entry.name}</AppText>
            </View>
            <AppText role="caption">{entry.coins.toLocaleString()} coins</AppText>
          </View>
        </Card>
      ))}
    </CommunityScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tab: { flex: 1, minWidth: 94 },
  lower: { marginTop: 12 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flex: 1 },
});
