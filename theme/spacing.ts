// Spacing scale kept as-is (already tuned across many rounds of visual
// iteration) — Nocturne's own scale (2.8/5.6/8.4/11.2/16.8/22.4, "density
// 0.7×") is meaningfully denser and retrofitting it risks cramping layouts
// that were never tuned against it. Radii are ported exactly (low-risk,
// purely cosmetic) — see docs/design-system/nocturne.md.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 14,
  full: 999,
} as const;
