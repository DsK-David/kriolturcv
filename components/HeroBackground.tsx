import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, spacing, withAlpha } from '../theme';
import { ProgressDots } from './ProgressDots';

const SLIDE_DURATION = 5000;
const CROSSFADE_DURATION = 900;
const CROSSFADE_EASE = Easing.bezier(0.4, 0, 0.2, 1);

type HeroBackgroundProps = {
  height: number;
  sources?: ImageSourcePropType[];
};

export function HeroBackground({ height, sources = [] }: HeroBackgroundProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const hasPhotos = sources.length > 0;

  // A timeout that restarts on every `activeIndex` change (autoplay or a
  // manual dot tap) so a tap always buys a full SLIDE_DURATION before the
  // carousel advances again, instead of autoplay firing right after it.
  useEffect(() => {
    if (sources.length < 2) {
      return;
    }
    const id = setTimeout(() => {
      setActiveIndex((current) => (current + 1) % sources.length);
    }, SLIDE_DURATION);
    return () => clearTimeout(id);
  }, [activeIndex, sources.length]);

  return (
    <View style={[styles.container, { height }]}>
      {hasPhotos ? (
        sources.map((source, index) => (
          <CarouselSlide key={index} source={source} active={index === activeIndex} />
        ))
      ) : (
        <>
          <LinearGradient
            colors={[...colors.heroGradient, colors.background]}
            locations={[0, 0.28, 0.52, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.sunGlowOuter} />
          <View style={styles.sunGlowInner} />
        </>
      )}

      <LinearGradient
        colors={['transparent', colors.background]}
        locations={[0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {sources.length > 1 && (
        <View style={styles.pagination}>
          <ProgressDots total={sources.length} activeIndex={activeIndex} onDotPress={setActiveIndex} />
        </View>
      )}
    </View>
  );
}

function CarouselSlide({ source, active }: { source: ImageSourcePropType; active: boolean }) {
  const opacity = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    opacity.value = withTiming(active ? 1 : 0, { duration: CROSSFADE_DURATION, easing: CROSSFADE_EASE });
  }, [active, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
      <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  sunGlowOuter: {
    position: 'absolute',
    top: '54%',
    alignSelf: 'center',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: withAlpha(colors.sunGlowOuter, 0.16),
  },
  sunGlowInner: {
    position: 'absolute',
    top: '58%',
    alignSelf: 'center',
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: withAlpha(colors.sunGlowCore, 0.9),
  },
  pagination: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.md,
  },
});
