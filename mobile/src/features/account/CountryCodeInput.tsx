import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { getCountryFlag, normalizeCountryCode } from '@/shared/countryCodes';
import { fontKey } from '@/ui/theme';
import { useTheme } from '@/ui/ThemeProvider';

interface CountryCodeInputProps {
  value: string;
  onChange: (nextCode: string) => void;
  style?: StyleProp<ViewStyle>;
  textColor?: string;
  fontSize?: number;
  accessibilityLabel?: string;
}

export function CountryCodeInput({
  value,
  onChange,
  style,
  textColor = '#2E4337',
  fontSize = 14,
  accessibilityLabel = 'Country calling code',
}: CountryCodeInputProps) {
  const flag = getCountryFlag(value);
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, style, focused && { borderColor: colors.primaryText, borderWidth: 2 }]}>
      <Text style={[styles.flag, { fontSize: fontSize + 2 }]}>{flag}</Text>
      <Text style={[styles.plus, { color: textColor, fontSize }]}>+</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        keyboardType="number-pad"
        maxLength={4}
        onChangeText={text => onChange(normalizeCountryCode(text))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { color: textColor, fontSize }]}
        underlineColorAndroid="transparent"
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 8,
  },
  flag: {
    includeFontPadding: false,
  },
  plus: {
    fontFamily: fontKey('Playpen Sans', 600),
    includeFontPadding: false,
  },
  input: {
    minWidth: 24,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: fontKey('Playpen Sans', 600),
    includeFontPadding: false,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
});
