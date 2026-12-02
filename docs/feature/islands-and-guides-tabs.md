# Islands and Guide tabs

The `islands` and `guide` tabs of `MainShell` were `PlaceholderScreen`s. Both have a backend, so they are now real screens. `trip` is still a placeholder (no backend for it yet).

## Islands tab (`screens/IslandsTabScreen.tsx`)

- `GET /islands` via `features/islands/useIslandsViewModel.ts` (featured islands first, then A–Z). Two-column grid of `IslandGridCard` (photo, name, main town); pull-to-refresh; loading, error + retry and empty states.
- Tapping a card pushes the existing `IslandDetailScreen` (`DetailRoute { type: 'island' }`), same as the Home carousel.
- Not to be confused with `screens/IslandsScreen.tsx`, which is the onboarding "Which islands?" step.

## Guide tab (`screens/GuidesScreen.tsx`)

- `GET /guides?sortBy=rating&limit=50[&island=..][&verified=true]` (`features/guides/guides.api.ts`). Filters: **Verified** switch, **All islands** and one chip per island (`GUIDE_ISLANDS` mirrors the `island` enum of the `guides` table). Answers from a previous filter that arrive late are dropped.
- `GuideCard`: avatar, name, verified badge, island · first two specialties, rating (reviews), hourly rate, availability dot (available / busy / offline).
- `GuideDetailScreen` (`GET /guides/:id`, `DetailRoute { type: 'guide' }`): stats (rating, rate, availability), specialties, languages, and two actions — **WhatsApp** (`https://wa.me/<digits>`) and **Call** (`tel:`).
- `rating` comes from MySQL DECIMAL as a string (`"4.9"`): always `Number(guide.rating)`.

## Notes / not done

- `phone` is part of the public `GET /guides` payload. The app only uses it to build the WhatsApp/call links and never displays it; whether it should stay public is a backend decision.
- Not wired yet (the backend has them): guide likes/favorites, share, `GET /guides/:id/stats`, in-app chat.
- `hourly_rate` is a free-text string (`€15`); there is no currency field.
- Texts: `islandsTab.*` and `guides.*` in `pt-PT`, `en` and `fr`.
