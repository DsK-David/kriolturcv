import { StyleSheet, View } from 'react-native';

import { colors, withAlpha } from '../theme';

// Concentric, decreasing-opacity rings fake a soft radial glow (RN has no
// native radial gradient) — a hard-edged circle reads as a flat cut-out.
const GLOW_LAYERS = [
  { size: 460, opacity: 0.03 },
  { size: 350, opacity: 0.05 },
  { size: 250, opacity: 0.08 },
  { size: 160, opacity: 0.13 },
  { size: 90, opacity: 0.2 },
];

type AtmosphericGlowProps = {
  centerTop?: number;
  centerRight?: number;
};

export function AtmosphericGlow({ centerTop = -60, centerRight = -40 }: AtmosphericGlowProps) {
  return (
    <View style={styles.container} pointerEvents="none">
      {GLOW_LAYERS.map((layer) => (
        <View
          key={layer.size}
          style={{
            position: 'absolute',
            top: centerTop - layer.size / 2,
            right: centerRight - layer.size / 2,
            width: layer.size,
            height: layer.size,
            borderRadius: layer.size / 2,
            backgroundColor: withAlpha(colors.glow, layer.opacity),
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
});
