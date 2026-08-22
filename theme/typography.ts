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
