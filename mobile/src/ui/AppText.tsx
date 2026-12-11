import { Text, type TextProps } from 'react-native';
import type { TextRole } from './styles';
import { palette, textStyle } from './theme';

interface Props extends Omit<TextProps, 'style' | 'role'> {
  role?: TextRole;
  tone?: 'default' | 'brand' | 'muted' | 'inverse' | 'danger';
}

const tones = {
  default: palette.tealInk,
  brand: palette.forest,
  muted: palette.mutedOlive,
  inverse: palette.white,
  danger: palette.danger,
};

export function AppText({ role = 'body', tone = 'default', ...props }: Props) {
  return <Text {...props} style={[textStyle(role), { color: tones[tone] }]} />;
}
