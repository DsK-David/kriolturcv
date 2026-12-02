import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

/**
 * How to draw a navigation surface on this device:
 * - `glass`: native Liquid Glass (iOS 26+, and the runtime API is really there).
 * - `blur`: the bar's original frosted-material recipe (older iOS and Android).
 * - `solid`: near-opaque surface, only when iOS "Reduce Transparency" is on.
 */
export type SurfaceMode = 'glass' | 'blur' | 'solid';

export function surfaceMode(input: {
  os: string;
  liquidGlass: boolean;
  glassApi: boolean;
  reduceTransparency: boolean;
}): SurfaceMode {
  if (input.os !== 'ios') return 'blur';
  if (input.reduceTransparency) return 'solid';
  return input.liquidGlass && input.glassApi ? 'glass' : 'blur';
}

function safe(read: () => boolean): boolean {
  try {
    return read();
  } catch {
    return false;
  }
}

/** Surface mode, following "Reduce Transparency" live. */
export function useSurfaceMode(): SurfaceMode {
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduceTransparency).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency);
    return () => subscription.remove();
  }, []);

  return surfaceMode({
    os: Platform.OS,
    // Some iOS 26 betas lack the glass API and crash if it's used: check at runtime first.
    liquidGlass: safe(isLiquidGlassAvailable),
    glassApi: safe(isGlassEffectAPIAvailable),
    reduceTransparency,
  });
}
