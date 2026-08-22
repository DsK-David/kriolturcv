# Nocturne — design system (source of truth)

Extracted from the Claude Design project "Cape Verde tourism app" (`claude.ai/design/p/0370be71-87e6-42d9-8909-84042648f73f`), design system "Nocturne". This is the actual design system the Figma/Claude Design mockups we've been screenshotting were built with — every color, font, icon and spacing value in `theme/` should trace back to this file, not be guessed from a screenshot.

## Identity

Quiet, compact dark interface. Near-neutral blue-grey ground, Inter at medium weight, soft 8px radii, accent used as a line/glow, never a flood fill. Left-aligned, asymmetric layouts. Outlined buttons (1px accent border, transparent fill), never solid-filled primary buttons.

## Color

```
--color-bg:      #161826
--color-surface: #232532
--color-text:    #e9e9ed
--color-accent:  #9184d9   (the one accent — a blurple, OKLCH hue 289.2)
--color-accent-2: #a7a1db  (machine-derived stand-in; treat as the same role as accent)
--color-divider: rgba(233, 233, 237, 0.16)
```

Tonal ramps (100 = lightest, 900 = darkest), generated in OKLCH on a shared lightness scale:

| Step | Neutral | Accent | Accent-2 |
|---|---|---|---|
| 100 | #f3f5fe | #f5f4ff | #f5f4ff |
| 200 | #e4e7f5 | #e7e5fe | #e7e5fe |
| 300 | #cfd3e5 | #d2cefd | #d2cefd |
| 400 | #b2b6ca | #b5abfc | #b5afe8 |
| 500 | #9397ab | #968ae0 | #9690c9 |
| 600 | #75798c | #796cbf | #7972a9 |
| 700 | #595d6c | #5d5294 | #5c5783 |
| 800 | #3f424d | #423a6a | #423e5d |
| 900 | #292b31 | #2b2741 | #2b293a |

Usage rule: dark steps (700–900) for tinted fills/hovers/subtle borders, 500 as the role's base, light steps (100–300) for text on tints. Never pure black/white — everything comes from these ramps.

Deck-only (not used in-app): `--color-section #262a60`, `--color-section-glow #353b80`, `--color-section-ghost #4c5397`.

## Type

Inter for both headings and body (`--font-heading` / `--font-body`, both `"Inter", system-ui, sans-serif`). Heading weight 500 (never bolder — hierarchy is size/space, not weight). Body weight 400.

Scale: h1 42px · h2 32px · h3 25px · h4 20px · h5 16px · h6 13px (uppercase, 0.08em tracking) · body 15px, line-height 1.55.

## Spacing & radius

Density 0.7× baked in:

```
--space-1: 2.8px   --space-2: 5.6px   --space-3: 8.4px
--space-4: 11.2px  --space-6: 16.8px  --space-8: 22.4px

--radius-sm: 4px   --radius-md: 8px   --radius-lg: 14px
```

## Icons

**Phosphor** (phosphoricons.com), not Ionicons/MaterialCommunityIcons — outline (`ph`) weight for inactive/default, fill (`ph-fill`) for active/selected states. Mobile package: `phosphor-react-native`.

Icons actually used in the app screens:
- Interests: `house-line` (family & roots), `wind` (kite & surf), `mountains` (trails), `music-notes` (morna & food), `waves` (diving)
- Tab bar: `house` (Discover), `compass` (Islands), `map-trifold` (Map), `path` (Trip), `lifebuoy` (Guide) — outline when inactive, fill + accent color when active
- Home header: `heart` (favorites), `lifebuoy` (practical guide)
- Search: `magnifying-glass`
- Featured/plan card: `path` (fill, accent)
- Misc: `arrow-left` (back), `caret-right`/`caret-up`/`caret-down`, `check`, `check-circle` (fill), `map-pin`, `plus`/`minus`, `qr-code`, `cloud-arrow-down`, `download-simple` (fill), `ticket` (fill), `cloud-slash` (fill)

## Elevation

```
--shadow-sm: 0 0 0 1px #3f424d
--shadow-md: 0 0 0 1px #595d6c, 0 6px 18px rgba(0,0,0,0.55)
--shadow-lg: 0 0 0 1px #9397ab, 0 16px 40px rgba(0,0,0,0.65)
```
On this dark ground, elevation = a hairline edge + ambient darkness, not a flood shadow.

## What we deliberately keep different from the source mockup

- **Brand name**: the mockup uses "Kabu Verdi" as a placeholder product name; our actual product is **Krioltur** — we keep our real name, only the visual system (color/type/icon/spacing) is ported.
- The mockup's onboarding has a **3rd step** ("Take it offline" — an offline-map-pack download toggle) that we haven't built; our onboarding is still 2 steps (Welcome → Islands). Noted as a gap, not built in this pass.
- Photos: the mockup sources live photos from Wikimedia Commons per island/experience (see `Kabu Verdi.dc.html`'s `PHOTO_ISLAND`/`PHOTO_EXP`/`PHOTO_HERO` maps) — these are real, usable URLs and should replace our local placeholder asset cycling where practical.

## Source files (for future reference)

Claude Design project `0370be71-87e6-42d9-8909-84042648f73f`, files `_ds/nocturne-126cb2d2-88fa-4c69-838c-9885d7e8ea5d/styles.css` (token source) and `Kabu Verdi.dc.html` (screen markup + copy + data, `ISLANDS`/`EXPS`/`obSteps()`/`navItems` in its `<script type="text/x-dc">` block). Read via the `DesignSync` tool (`get_project`/`list_files`/`get_file`), not WebFetch — `claude.ai/design/...` URLs aren't fetchable that way.
