# Backend — cópia do krioltur, adaptada

## O que é

`backend/` é uma cópia do backend real do projeto `krioltur` (`/Users/ideiamacbookpro/santos/krioltur/backend`) — Node/TypeScript + Express + Knex/MySQL, com auth (JWT + refresh token), rate limiting, e as tabelas `tourist_places`/`guides` já populadas com 44 lugares reais de Cabo Verde. O projeto `krioltur` original **não foi tocado** — isso é uma cópia isolada, com seu próprio banco de dados.

Não copiado: `node_modules`, `.git`, e os arquivos com segredos reais do Krioltur (`.env`, `SECRETS_LOCAL.md`) — o kriolturcv tem os seus próprios, gerados do zero (ver abaixo).

## Como rodar localmente

Nesta máquina não tem Docker instalado, então o `docker-compose.yml` do repo (mantido pra quem tiver Docker) não é o caminho usado aqui. Tem **dois** MySQL instalados nesta máquina disputando a porta 3306: um standalone (`/usr/local/mysql`) e o do XAMPP — só um consegue estar de pé por vez. O que está rodando (e é o que o phpMyAdmin do XAMPP na prática se conecta) é o **standalone**, com um banco `kriolturcv` que já é a cópia real do schema do Krioltur (44 `tourist_places`, todas as migrations antigas já aplicadas). As credenciais reais estão só no `backend/.env` (gitignored) — não documentadas aqui.

```bash
cd backend
npm install
npm run migrate   # aplica só as 3 migrations novas do kriolturcv (o resto já existia)
npm run seed        # popula tourist_places/guides/islands + backfill de interest_tags
npm run dev            # sobe a API
```

- API: `http://localhost:3000/api` — já é o default de `EXPO_PUBLIC_API_URL` no `.env` da raiz do mobile, não precisa mexer em nada.
- Se `npm run migrate` falhar com "Access denied", os dois MySQL entraram em conflito de novo — confira qual dos dois está de pé na porta 3306 (`lsof -i :3306` ou tentar conectar com o client) e ajuste `backend/.env` conforme as credenciais desse.

### Alternativa: Docker (outras máquinas)

Em uma máquina com Docker instalado, `docker-compose.yml` sobe um MySQL isolado (porta `3307`, sem conflito com nada) + Adminer (`http://localhost:8083`):

```bash
docker-compose up -d mysql adminer
cd backend && npm install && npm run migrate && npm run seed && npm run dev
```

Nesse caso ajuste `EXPO_PUBLIC_API_URL` no `.env` da raiz do mobile pra bater com a porta que você usar (a API em si continua saindo em `:3000` mesmo com o MySQL em `:3307`, a menos que rode a API containerizada também — aí o Compose mapeia `:3001`).

## `.env` do backend

Já existe um `backend/.env` real (gitignored, nunca vai pro commit) com segredos JWT gerados via `npm run secrets` e credenciais batendo com o `docker-compose.yml`. Se precisar recriar do zero: copie `backend/.env.example` e rode `npm run secrets` pra gerar `JWT_SECRET`/`JWT_REFRESH_SECRET` novos.

## O que mudou em relação ao krioltur original

- `DB_NAME` default: `kriolturcv` (era `krioltur`).
- Coluna `country` nova em `users` (migration `20260822000001`).
- Tabela `islands` nova (migration `20260822000002` + seed `006_islands.ts`) — os nomes batem exatamente com o enum `island` de `tourist_places`/`guides`, sem camada de mapeamento.
- Coluna `interest_tags` (JSON) nova em `tourist_places` (migration `20260822000003`), populada por um mapeamento automático `category → interests` no seed `007_backfill_interest_tags.ts` — ver [`islands-and-feed.md`](../feature/islands-and-feed.md) pra detalhe do algoritmo.
- `REQUIRE_2FA=false` por padrão — login em um passo, sem o fluxo de OTP por push do Krioltur. Ver [`auth.md`](../feature/auth.md#2fa).
- Endpoint novo `GET /feed`.
- `GOOGLE_CLIENT_ID` do `.env.example` foi limpo (era o client ID real do Krioltur, não serve pro bundle id do kriolturcv).
