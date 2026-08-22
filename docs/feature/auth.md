# Login / Cadastro

## O que é

Gate obrigatório entre a Welcome screen e a tela de ilhas: o usuário precisa entrar ou criar conta antes de continuar o onboarding. Ver [`backend-setup.md`](../addons/backend-setup.md) pra como rodar a API que isso tudo depende.

## Telas

- `screens/LoginScreen.tsx` — email + senha, com botões "Continuar com Google"/"Continuar com Apple" **mock** (mostram "Coming soon" ao tocar — a integração real de Google já existe no backend copiado, só não está ligada no app ainda; Apple não existe em nenhum dos dois lados).
- `screens/SignupScreen.tsx` — nome, email, país (`components/CountryPickerModal.tsx`, lista em `data/countries.ts`), senha + confirmar senha (validação client-side, só checa se as duas batem).

### Visual/motion (reaproveita o padrão do modal de idioma)

- `components/AuthScreenLayout.tsx` — scaffold compartilhado pelas duas telas: glow atmosférico (`components/AtmosphericGlow.tsx`, extraído do `LanguageSelectionModal` — mesmo componente nos dois lugares agora), eyebrow + título em Fraunces, entrada com fade+subida (420ms, `cubic-bezier(0.4,0,0.2,1)` — mesma personalidade "premium/tranquila" do resto do app). Ao trocar entre Login e Signup (`App.tsx` desmonta uma tela e monta a outra), essa animação de entrada/saída do Reanimated (`entering`/`exiting`) faz a transição em vez de um corte seco.
- `components/TextField.tsx` — borda anima de cor (cinza → roxo) ao focar o campo, 200ms.
- `components/SocialButton.tsx` — botões Google/Apple com feedback de toque (scale 0.97), reaproveitável.

## 2FA

O backend original do Krioltur exige OTP por push notification antes de emitir token (`AuthController.login`). Isso foi colocado atrás de uma flag: `config.requireTwoFactor` (env `REQUIRE_2FA`, **default `false`** pro kriolturcv) — com a flag desligada, `login()` emite os tokens direto, sem o passo de OTP, igual o `register()` já fazia. O código do 2FA continua no lugar, intacto — é só um `if` no início do fluxo. Pra ligar depois (quando o app tiver push notification configurado pra outra coisa), basta `REQUIRE_2FA=true` no `.env`.

## Sessão no app

- `auth/tokenStorage.ts` — access/refresh token em `expo-secure-store` (não AsyncStorage — são segredos).
- `auth/useAuth.ts` — estado de sessão (`isAuthenticated`, `user`), gate de boot no `App.tsx` igual o padrão do idioma. Persiste o perfil do usuário (nome/email/país) em AsyncStorage — não é segredo, só dado de exibição.
- `api/client.ts` — wrapper de fetch: anexa o access token, e se receber 401 tenta renovar via `/auth/refresh-token` uma vez antes de desistir (`refreshPromise` evita duas renovações simultâneas se duas chamadas caírem em 401 ao mesmo tempo).

## Backend — o que mudou

- `country` (novo campo obrigatório em `POST /auth/register`, migration `20260822000001_add_country_to_users.ts`).
- `REQUIRE_2FA` (config flag, ver acima).
