import { BlurView } from 'expo-blur';
import { GlassView } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CompassIcon,
  HouseIcon,
  LifebuoyIcon,
  MapTrifoldIcon,
  PathIcon,
  type Icon,
} from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, radii, spacing, type, withAlpha } from '../theme';
import { useSurfaceMode, type SurfaceMode } from './glassSupport';

export type TabKey = 'discover' | 'islands' | 'map' | 'trip' | 'guide';

const TABS: { key: TabKey; icon: Icon; labelKey: string }[] = [
  { key: 'discover', icon: HouseIcon, labelKey: 'tabs.discover' },
  { key: 'islands', icon: CompassIcon, labelKey: 'tabs.islands' },
  { key: 'map', icon: MapTrifoldIcon, labelKey: 'tabs.map' },
  { key: 'trip', icon: PathIcon, labelKey: 'tabs.trip' },
  { key: 'guide', icon: LifebuoyIcon, labelKey: 'tabs.guide' },
];

// How much space a screen behind the bar should reserve at the bottom (its
// own content padding / floating-card offset) so nothing ends up hidden
// under it — the bar renders itself as a floating overlay now (see
// `styles.wrap`), it no longer pushes sibling content up by taking its own
// row in the layout. Excludes the safe-area inset, which each screen already
// adds on top of this via `insets.bottom`.
export const FLOATING_TAB_BAR_CLEARANCE = 78;

type BottomTabBarProps = {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
};

/**
 * The bar's background, by device:
 * - `glass`: native Liquid Glass (iOS 26+). The bar itself is the glass (no
 *   glass stacked on glass), `regular` variant so it stays legible over any
 *   content, lightly tinted with the brand color.
 * - `blur`: the recipe the bar always had — Apple's ultra-thin material +
 *   a faint brand tint + a soft sheen (older iOS; on Android BlurView falls
 *   back to a plain semi-transparent tint).
 * - `solid`: near-opaque, when iOS "Reduce Transparency" is on.
 */
function BarSurface({ mode, children }: { mode: SurfaceMode; children: React.ReactNode }) {
  if (mode === 'glass') {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme="dark"
        tintColor={withAlpha(colors.accent900, 0.16)}
        isInteractive
        style={styles.bar}>
        {children}
      </GlassView>
    );
  }

  if (mode === 'solid') {
    return <View style={[styles.bar, styles.barEdge, styles.barSolid]}>{children}</View>;
  }

  return (
    <View style={[styles.bar, styles.barEdge]}>
      {/* Apple's own "ultra thin material" — the exact frosted glass Control
          Center/widgets use, and meaningfully more see-through than the
          generic 'dark' tint (which adds a much heavier black wash on top
          of the blur). */}
      <BlurView intensity={100} tint="systemUltraThinMaterialDark" style={StyleSheet.absoluteFill} />
      <View style={styles.tint} pointerEvents="none" />
      <LinearGradient
        colors={[withAlpha(colors.overlayLight, 0.16), withAlpha(colors.overlayLight, 0)]}
        style={styles.sheen}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

/**
 * Floats over whatever's on screen (absolute, not a layout sibling) — that's
 * what makes the glass effect actually mean something: the material needs
 * real content behind it to blur, not just the screen's own flat background.
 */
export function BottomTabBar({ activeTab, onTabChange }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const mode = useSurfaceMode();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.md) }]} pointerEvents="box-none">
      <BarSurface mode={mode}>
        <View style={styles.row}>
          {TABS.map((tab) => {
            const isActive = tab.key === activeTab;
            const TabIcon = tab.icon;
            return (
              <Pressable
                key={tab.key}
                style={styles.tab}
                onPress={() => onTabChange(tab.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}>
                <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
                  <TabIcon
                    size={19}
                    weight={isActive ? 'fill' : 'regular'}
                    color={isActive ? colors.background : colors.neutral500}
                  />
                </View>
                <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
                  {t(tab.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </BarSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  bar: {
    borderRadius: radii.full,
    overflow: 'hidden',
    paddingVertical: spacing.sm,
  },
  // The glass draws its own edge; the other surfaces need this hairline.
  barEdge: {
    borderWidth: 1,
    borderColor: withAlpha(colors.overlayLight, 0.14),
  },
  barSolid: {
    backgroundColor: withAlpha(colors.backgroundElevated, 0.96),
  },
  // Barely-there brand cast on top of the system material, so it reads as
  // "this app's glass" rather than plain neutral gray — kept intentionally
  // faint, the whole point is seeing through it.
  tint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: withAlpha(colors.accent900, 0.16),
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  row: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.accent,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    color: colors.neutral600,
  },
  labelActive: {
    fontFamily: fonts.bodySemiBold,
    color: colors.textPrimary,
  },
});
