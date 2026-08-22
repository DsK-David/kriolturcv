import { useEffect, useRef, useState } from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

// Premium/tranquil motion personality: gentle, unhurried, no overshoot.
const EASE = Easing.bezier(0.4, 0, 0.2, 1);
const EXIT_DURATION = 220;
const ENTER_DURATION = 420;
const EXIT_DISTANCE = -10;
const ENTER_DISTANCE = 14;

type CrossfadeTextProps = {
  text: string;
  style?: StyleProp<TextStyle>;
};

/** Swaps `text` with a fade + rise transition instead of snapping instantly. */
export function CrossfadeText({ text, style }: CrossfadeTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (text === displayText) {
      return;
    }
    translateY.value = withTiming(EXIT_DISTANCE, { duration: EXIT_DURATION, easing: EASE });
    opacity.value = withTiming(0, { duration: EXIT_DURATION, easing: EASE }, (finished) => {
      if (finished) {
        runOnJS(setDisplayText)(text);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    translateY.value = ENTER_DISTANCE;
    opacity.value = 0;
    translateY.value = withTiming(0, { duration: ENTER_DURATION, easing: EASE });
    opacity.value = withTiming(1, { duration: ENTER_DURATION, easing: EASE });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayText]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.Text style={[style, animatedStyle]}>{displayText}</Animated.Text>;
}
