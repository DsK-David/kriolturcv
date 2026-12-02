# Request a ride with Nha Terra (from "how to get there")

When the user picks **Car** on a route, the route card shows a **Nha Terra** row with the trip price and, on **Request**, hands the trip over to the Nha Terra app. If the app is not installed, an explanatory sheet (with the store link when there is one) appears instead.

## Flow

1. The user picks a place → **Car**. The route is drawn as always (`features/directions`).
2. First time ever: the row explains that approximate origin and destination are sent to Nha Terra and offers **See price**. Tapping it is the consent (`useRideConsent`, stored once). After that the price loads by itself.
3. `useRideQuoteViewModel` → `POST /api/transport/quote` (our backend) → Nha Terra partner API. Shows the price and "arrives in ~N min", or "no drivers nearby" (button disabled). No service on this trip (other island, outside the area) or Nha Terra down → the row simply does not appear; the route is never affected.
4. **Request** → `RideConfirmSheet`: trip summary, price, "estimated price, final amount confirmed in Nha Terra". Quotes last about 1 minute; a stale one is refreshed first and, if the price moved, the sheet stays open with the new value.
5. **Open Nha Terra** → `openNhaTerra()` → `nhaterra://pedido/novo?...`. The link only pre-fills the request screen. **The user confirms inside Nha Terra; Krioltur never creates the order.**
6. Opening fails (nothing handles the link) → `InstallNhaTerraSheet`.

## Link contract v1 (to Nha Terra)

```
nhaterra://pedido/novo?v=1&servico=PESSOAS&oAtual=1&dLat=..&dLng=..&dNome=..&origem=krioltur&ref=<random>
```

- `oAtual=1`: pickup = Nha Terra's own GPS (labelled in its language). The destination travels as exact coordinates because the link never leaves the device.
- `ref`: random id for attribution only. Not a user id, not a quote id.
- Nha Terra must treat every parameter as untrusted input (validate coordinates, same island, sanitise names).

## Backend (`backend/src/modules/transport`)

| File | Role |
|---|---|
| `NhaTerraProvider.ts` | `POST {NHATERRA_API_URL}/parceiros/estimativa` with `X-Partner-Key`; 3 s timeout; errors never include the key |
| `CircuitBreaker.ts` | 3 consecutive failures → fail fast for 30 s, then one trial call |
| `GetRideQuoteUseCase.ts` | rounds coordinates to 3 decimals (~110 m), 60 s cache, never throws (`UNAVAILABLE`) |
| `TransportController.ts` / `transport.routes.ts` | `POST /api/transport/quote`, public, 20 req/min per IP |

Config (`backend/.env`): `NHATERRA_API_URL`, `NHATERRA_PARTNER_KEY` (created with `npm run partner:create` in the Nha Terra backend), `NHATERRA_ENABLED=false` as kill switch. Without URL and key the integration is off and `/transport/quote` answers `UNAVAILABLE`.

## Privacy

- Our server sends Nha Terra only coordinates rounded to ~110 m. No user id, no place name.
- The partner key lives only in the backend `.env` (git-ignored).
- Nothing about the quote is stored or logged.

## Developing with Expo Go

Expo Go ignores custom schemes, so inside Expo Go the link becomes `exp://<this Metro's host>:8082/--/pedido/novo?...` automatically (`resolveLinkBase()` in `nhaTerraLink.ts`). Only run Nha Terra's Metro on port 8082:

```
# nhaterra_transport/mobile
EXPO_PUBLIC_API_URL=http://<ip>:3001/api/v1 npx expo start --port 8082 --lan
```

Other port: `EXPO_PUBLIC_NHATERRA_DEV_PORT`. Force any base: `EXPO_PUBLIC_NHATERRA_LINK_BASE`.

Opening the link switches Expo Go to the Nha Terra project (Krioltur goes to the background). `EXPO_PUBLIC_NHATERRA_FORCE_STATE=missing` exercises the "not installed" sheet. Real scheme handling, store links and universal links need a dev build / TestFlight.

## Not done yet

- (Done in Nha Terra: `scheme`, link parser, pending link after login, `orders.source = 'krioltur'` — see its `docs/PARCEIROS.md`.)
- Store URLs (the app is not published).
- Returning to Krioltur after the request.
