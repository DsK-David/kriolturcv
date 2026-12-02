# Viagem (roteiros)

Aba **Viagem** = roteiro com dias e lugares. Privado: exige login.

## Backend (`backend/src/modules/trips`)
- Tabelas: `trips`, `trip_days` (único `trip_id+day_number`), `trip_stops` (único `trip_day_id+place_id`). Migration `20261202000001_create_trips.ts`.
- Limites: 20 roteiros/utilizador, 14 dias, 20 lugares/dia (409 com campo `limit`).
- Segurança: tudo filtrado por `userId`; recurso de outro utilizador → 404.
- Rotas (`/api/trips`, todas com `authenticate`):
  - `GET /`, `POST /` (`{title, days?, startDate?}`), `GET|PATCH|DELETE /:id`
  - `POST /:id/days`, `DELETE /:id/days/:dayId` (renumera; mínimo 1 dia)
  - `POST /:id/days/:dayId/stops` (`{placeId}`; duplicado no dia → 409)
  - `PUT /:id/days/:dayId/stops/order` (`{stopIds}`, mesma lista)
  - `PATCH /:id/stops/:stopId` (`{note?, dayId?}` mover/nota), `DELETE /:id/stops/:stopId`
- Testes: `NODE_ENV=test npx jest trips` (14 testes).

## Mobile
- `features/trips/*` (api, view models, folhas: criar, escolher lugar, renomear, adicionar a roteiro).
- `screens/TripsScreen.tsx` (lista) e `screens/TripDetailScreen.tsx` (dias/lugares, subir/descer, remover).
- `PlaceDetailScreen`: botão marcador "Adicionar a um roteiro" (só com login).
- i18n: chave `trips.*` em pt-PT/en/fr.
