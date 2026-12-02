import { useEffect, useState } from 'react';
import { AccessibilityInfo, type ImageStyle, type StyleProp } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type FadeImageProps = {
  uri: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
};

/** Plain RN Image has no load transition — photos otherwise pop in the instant they finish downloading. */
export function FadeImage({ uri, style, resizeMode = 'cover' }: FadeImageProps) {
  const opacity = useSharedValue(0);
  const [renderedUri, setRenderedUri] = useState(uri);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  // Resets the fade when the source changes (e.g. a card recycled for a
  // different place) instead of showing the previous photo at full opacity.
  if (renderedUri !== uri) {
    opacity.value = 0;
    setRenderedUri(uri);
  }

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.Image
      source={{ uri }}
      style={[style, animatedStyle]}
      resizeMode={resizeMode}
      onLoad={() => {
        opacity.value = reduceMotion ? 1 : withTiming(1, { duration: 220 });
      }}
    />
  );
}
