import { Image, Text, type TextStyle } from 'react-native';
import { art, type Artwork } from './art';
import { fontKey, palette } from '@/ui/theme';

export function Picture({ name, size }: { name: Artwork; size: number }) {
  return (
    <Image
      source={art[name]}
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
}
export function Caption({
  children,
  size = 14,
  weight = 600,
  color = palette.tealInk,
  style,
}: {
  children: React.ReactNode;
  size?: number;
  weight?: number;
  color?: string;
  style?: TextStyle;
}) {
  return (
    <Text
      style={[
        { fontFamily: fontKey('Playpen Sans', weight), fontSize: size, color },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
