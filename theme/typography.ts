// Nocturne uses Inter for both headings and body — heading weight caps at
// 500 ("never bolder than 500 — hierarchy here is size and space").
// Key names kept stable so existing components don't need touching.
export const fonts = {
  display: 'Inter_500Medium',
  displayMedium: 'Inter_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

// Named type scale so every screen draws from the same sizes instead of
// picking ad-hoc numbers per component. Floor is 11 (iOS HIG's minimum for
// captions/labels); steps roughly follow a 1.15-1.25 modular ratio up to the
// 34/40 display size already used on the language-selection screen.
export const type = {
  eyebrow: { size: 11, lineHeight: 13 },
  caption: { size: 12, lineHeight: 16 },
  footnote: { size: 13, lineHeight: 18 },
  body: { size: 15, lineHeight: 21 },
  bodyLg: { size: 16, lineHeight: 22 },
  subtitle: { size: 17, lineHeight: 23 },
  title3: { size: 20, lineHeight: 25 },
  title2: { size: 23, lineHeight: 28 },
  title1: { size: 28, lineHeight: 33 },
  display: { size: 34, lineHeight: 40 },
} as const;
