import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useTheme } from './ThemeProvider';

export function ThemeSwitch() {
  const { isDark, toggle, colors } = useTheme();
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => () => rotation.stopAnimation(), [rotation]);

  function changeTheme() {
    rotation.stopAnimation();
    rotation.setValue(1);
    toggle();
    Animated.timing(rotation, {
      toValue: 0,
      duration: 340,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      aria-checked={isDark}
      accessibilityState={{ checked: isDark }}
      onPress={changeTheme}
      style={styles.switch}
    >
      <Animated.Text
        style={[
          styles.icon,
          {
            color: colors.tealInk,
            transform: [
              {
                rotate: rotation.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '-150deg'],
                }),
              },
            ],
          },
        ]}
      >
        {isDark ? '☀' : '☾'}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switch: {
    width: 28,
    height: 32,
    marginRight: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 24, lineHeight: 28, textAlign: 'center' },
});
