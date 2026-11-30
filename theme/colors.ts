// Exact values from the Nocturne design system — see docs/design-system/nocturne.md.
// Key names are kept stable so existing components don't need touching.

/** Adds an alpha channel to a hex token, e.g. withAlpha(colors.accent, 0.5). */
export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const colors = {
  background: '#161826',
  backgroundElevated: '#232532',
  textPrimary: '#e9e9ed',
  textSecondary: 'rgba(233, 233, 237, 0.70)',
  textMuted: 'rgba(233, 233, 237, 0.55)',
  accent: '#9184d9',
  accentSoft: 'rgba(145, 132, 217, 0.16)',
  border: 'rgba(233, 233, 237, 0.16)',
  chipBackground: '#232532',
  progressInactive: '#595d6c',
  danger: '#E5484D',
  heroGradient: ['#F5E1B8', '#F0AE6E', '#D97757', '#5B3F5C'] as const,

  // One-off overlay/glow tints — kept as tokens (not inline rgba literals in
  // components) so they stay part of the single source of truth.
  glow: '#8c7cf0',
  overlayLight: '#ffffff',
  sunGlowOuter: '#fff7e0',
  sunGlowCore: '#fffaeb',

  // Full tonal ramps (100 lightest -> 900 darkest), OKLCH-generated on a
  // shared lightness scale. Prefer these over ad-hoc opacity tricks when a
  // component needs a specific tonal step.
  neutral100: '#f3f5fe',
  neutral200: '#e4e7f5',
  neutral300: '#cfd3e5',
  neutral400: '#b2b6ca',
  neutral500: '#9397ab',
  neutral600: '#75798c',
  neutral700: '#595d6c',
  neutral800: '#3f424d',
  neutral900: '#292b31',

  accent100: '#f5f4ff',
  accent200: '#e7e5fe',
  accent300: '#d2cefd',
  accent400: '#b5abfc',
  accent500: '#968ae0',
  accent600: '#796cbf',
  accent700: '#5d5294',
  accent800: '#423a6a',
  accent900: '#2b2741',
} as const;

/** One hue per `tourist_places.category`, used by map pins and filters. */
export const categoryColors: Record<string, string> = {
  praia: '#3ba7d6',
  montanha: '#c9804f',
  historia: '#d9a23b',
  cultura: '#9184d9',
  natureza: '#3fa774',
};
