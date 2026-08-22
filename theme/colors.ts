// Exact values from the Nocturne design system — see docs/design-system/nocturne.md.
// Key names are kept stable so existing components don't need touching.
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
