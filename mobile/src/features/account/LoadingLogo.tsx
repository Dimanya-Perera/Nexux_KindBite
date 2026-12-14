import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type ImageSourcePropType } from 'react-native';

type Track = {
  // [milliseconds, value], matching the authored Remotion entrance.
  keyframes: readonly (readonly [number, number])[];
  easing: (progress: number) => number;
  perceptualScale?: boolean;
};
type MotionProperty = 'opacity' | 'translation' | 'rotation' | 'scale';
type Layer = {
  source: ImageSourcePropType;
  origin: string;
  offset: readonly [number, number];
  tracks: Record<MotionProperty, Track>;
};

const sweep = Easing.bezier(0.16, 1, 0.3, 1);
const settle = Easing.bezier(0.22, 1, 0.36, 1);
const still: Track = { keyframes: [[0, 1]], easing: Easing.linear };
const useNativeDriver = Platform.OS !== 'web';

// The four PNGs are exact pixel layers from the supplied transparent logo.
// Translation is relative to the 650 x 626.534296 Remotion logo, not its canvas.
const layers: readonly Layer[] = [
  {
    source: require('./assets/loading-logo/green-ribbon.png'),
    origin: '50% 62%',
    offset: [-135 / 650, 88 / 626.534296],
    tracks: {
      opacity: { keyframes: [[0, 0], [180, 1]], easing: Easing.linear },
      translation: { keyframes: [[0, 1], [950, 0]], easing: sweep },
      rotation: { keyframes: [[0, -38], [1050, 0]], easing: sweep },
      scale: still,
    },
  },
  {
    source: require('./assets/loading-logo/gold-ribbon.png'),
    origin: '50% 62%',
    offset: [135 / 650, 65 / 626.534296],
    tracks: {
      opacity: { keyframes: [[150, 0], [340, 1]], easing: Easing.linear },
      translation: { keyframes: [[150, 1], [1120, 0]], easing: sweep },
      rotation: { keyframes: [[150, 32], [1150, 0]], easing: sweep },
      scale: still,
    },
  },
  {
    source: require('./assets/loading-logo/heart.png'),
    origin: '50% 76%',
    offset: [0, 90 / 626.534296],
    tracks: {
      opacity: { keyframes: [[430, 0], [670, 1]], easing: Easing.linear },
      translation: { keyframes: [[430, 1], [1280, 0]], easing: sweep },
      rotation: { keyframes: [[0, 0]], easing: Easing.linear },
      scale: { keyframes: [[430, 0.42], [1040, 1.035], [1420, 1]], easing: settle, perceptualScale: true },
    },
  },
  {
    source: require('./assets/loading-logo/leaf.png'),
    origin: '50% 22%',
    offset: [0, 0],
    tracks: {
      opacity: { keyframes: [[980, 0], [1140, 1]], easing: Easing.linear },
      translation: { keyframes: [[0, 0]], easing: Easing.linear },
      rotation: { keyframes: [[980, -32], [1500, 6], [1950, 0]], easing: settle },
      scale: { keyframes: [[980, 0.04], [1500, 1.065], [1950, 1]], easing: settle, perceptualScale: true },
    },
  },
];

function animateTrack(value: Animated.Value, track: Track) {
  value.setValue(track.keyframes[0][1]);
  return Animated.sequence([
    Animated.delay(track.keyframes[0][0]),
    ...track.keyframes.slice(1).map(([time, toValue], index) => {
      const [previousTime, fromValue] = track.keyframes[index];
      // Remotion interpolates perceived scale by visible area (scale squared).
      const easing = track.perceptualScale && fromValue !== toValue
        ? (progress: number) => (
          Math.sqrt(fromValue ** 2 + (toValue ** 2 - fromValue ** 2) * track.easing(progress)) - fromValue
        ) / (toValue - fromValue)
        : track.easing;
      return Animated.timing(value, {
        toValue, duration: time - previousTime, easing, useNativeDriver,
      });
    }),
  ]);
}

function LogoLayer({ layer, width, height, reduceMotion }: {
  layer: Layer;
  width: number;
  height: number;
  reduceMotion: boolean | null;
}) {
  const [motion] = useState(() => ({
    opacity: new Animated.Value(layer.tracks.opacity.keyframes[0][1]),
    translation: new Animated.Value(layer.tracks.translation.keyframes[0][1]),
    rotation: new Animated.Value(layer.tracks.rotation.keyframes[0][1]),
    scale: new Animated.Value(layer.tracks.scale.keyframes[0][1]),
  }));

  useEffect(() => {
    if (reduceMotion === null) return;
    if (reduceMotion) {
      motion.opacity.setValue(1);
      motion.translation.setValue(0);
      motion.rotation.setValue(0);
      motion.scale.setValue(1);
      return;
    }
    const properties = Object.keys(layer.tracks) as MotionProperty[];
    const animation = Animated.parallel(properties.map(property => animateTrack(motion[property], layer.tracks[property])));
    animation.start();
    return () => animation.stop();
  }, [layer, motion, reduceMotion]);

  return (
    <Animated.Image
      source={layer.source}
      accessible={false}
      resizeMode="stretch"
      fadeDuration={0}
      style={[
        StyleSheet.absoluteFill,
        {
          width, height,
          opacity: motion.opacity,
          transformOrigin: layer.origin,
          transform: [
            { translateX: motion.translation.interpolate({ inputRange: [0, 1], outputRange: [0, width * layer.offset[0]] }) },
            { translateY: motion.translation.interpolate({ inputRange: [0, 1], outputRange: [0, height * layer.offset[1]] }) },
            { rotate: motion.rotation.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) },
            { scale: motion.scale },
          ],
        },
      ]}
    />
  );
}

export function LoadingLogo({ width, height, offsetX, reduceMotion }: {
  width: number;
  height: number;
  offsetX: number;
  reduceMotion: boolean | null;
}) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ width, height, left: offsetX }}
    >
      {layers.map((layer, index) => (
        <LogoLayer key={index} layer={layer} width={width} height={height} reduceMotion={reduceMotion} />
      ))}
    </View>
  );
}
