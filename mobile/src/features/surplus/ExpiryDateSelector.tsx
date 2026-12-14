import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/ui';
import { themedStyles } from '@/ui/ThemeProvider';

const dateLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric',
});
const monthLabel = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function formatExpiryDate(date: Date) {
  return dateLabel.format(date);
}

export function ExpiryDateSelector({ value, onChange, error }: {
  value?: Date;
  onChange: (date: Date) => void;
  error?: string;
}) {
  const s = useStyles();
  const [month, setMonth] = useState<Date>();
  const year = month?.getFullYear() ?? 0;
  const index = month?.getMonth() ?? 0;
  const offset = month ? (month.getDay() + 6) % 7 : 0;
  const days = month ? new Date(year, index + 1, 0).getDate() : 0;

  return (
    <View style={s.field}>
      <AppText role="secondaryBody">Expiry date</AppText>
      <Button variant="outlined" onPress={() => {
        if (month) setMonth(undefined);
        else {
          const date = value ?? new Date();
          setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
        }
      }}>
        {month ? 'Close calendar' : value ? formatExpiryDate(value) : 'Select expiry date'}
      </Button>
      {error && <AppText role="caption" tone="danger">{error}</AppText>}
      {month && (
        <View style={s.calendar}>
          <View style={s.monthRow}>
            <Button variant="ghost" accessibilityLabel="Previous month"
              onPress={() => setMonth(new Date(year, index - 1, 1))}>‹</Button>
            <AppText role="secondaryBody" accessibilityLiveRegion="polite">{monthLabel.format(month)}</AppText>
            <Button variant="ghost" accessibilityLabel="Next month"
              onPress={() => setMonth(new Date(year, index + 1, 1))}>›</Button>
          </View>
          <View style={s.days}>
            {weekdays.map(day => (
              <View key={day} style={s.cell}><AppText role="caption" tone="muted">{day}</AppText></View>
            ))}
            {Array.from({ length: offset }, (_, i) => <View key={'blank-' + i} style={s.cell} />)}
            {Array.from({ length: days }, (_, i) => {
              const date = new Date(year, index, i + 1);
              const selected = date.getTime() === value?.getTime();
              return (
                <Pressable key={i} accessibilityRole="button" accessibilityLabel={formatExpiryDate(date)}
                  accessibilityState={{ selected }} style={[s.cell, selected && s.selected]}
                  onPress={() => { onChange(date); setMonth(undefined); }}>
                  <AppText role="secondaryBody" tone={selected ? 'inverse' : 'default'}>{i + 1}</AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const useStyles = themedStyles(colors => StyleSheet.create({
  field: { gap: 6 },
  calendar: { padding: 8, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 12, backgroundColor: colors.surface },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  days: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  selected: { borderRadius: 12, backgroundColor: colors.forest },
}));
