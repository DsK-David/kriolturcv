# Krioltur · API

API da [app Krioltur](../README.md): Node.js, Express, TypeScript, Knex e MySQL, com autenticação JWT.
Começou como cópia do backend do projeto Krioltur anterior, por isso inclui rotas que a app atual não usa
(conversas, subscrições, partilhas, administração).

## Arrancar

Precisas de Node.js 20 ou superior e de MySQL 8.

```bash
npm install
```

```bash
cp .env.example .env
```

Gera os dois segredos JWT e cola-os no `.env` (o comando só os mostra, não grava nada):

```bash
npm run secrets
```

Preenche também `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`. Depois:

```bash
npm run migrate
```

```bash
npm run seed
```

```bash
npm run dev
```

A API fica em `http://localhost:3000/api` e o estado em `http://localhost:3000/health`. Para usar outra porta, define
`PORT`.

> **Atenção:** `npm run seed` apaga e volta a preencher as tabelas de lugares, guias e ilhas. Não o corras sobre dados
> que queiras guardar.

O servidor recusa arrancar com segredos em falta, curtos (menos de 32 caracteres) ou de exemplo. Em produção exige
também `CORS_ORIGIN`.

### Com Docker

Na raiz do projeto, para ter só a base de dados e o Adminer:

```bash
docker-compose up -d mysql adminer
```

| Serviço | Endereço no teu computador |
|---|---|
| MySQL | `localhost:3307` |
| Adminer | `http://localhost:8083` |
| API, se levantares também o serviço `backend` | `http://localhost:3001` |

Põe no `.env` a porta `3307` e as credenciais definidas no `docker-compose.yml`. Esses valores são só para
desenvolvimento local.

## Variáveis de ambiente

A lista completa, com explicações, está em [`.env.example`](.env.example).

| Variável | Valor por omissão no exemplo | Para quê |
|---|---|---|
| `PORT` · `API_PREFIX` | `3000` · `/api` | Onde a API responde |
| `DB_*` | `DB_NAME=kriolturcv` | Ligação ao MySQL |
| `JWT_SECRET` · `JWT_REFRESH_SECRET` | sem valor | Assinatura dos tokens |
| `JWT_ACCESS_EXPIRATION` · `JWT_REFRESH_EXPIRATION` | `15m` · `7d` | Duração da sessão |
| `REQUIRE_2FA` | `false` | Código por notificação push no início de sessão |
| `RATE_LIMIT_WINDOW_MS` · `RATE_LIMIT_MAX_REQUESTS` | `900000` · `100` | Limite de pedidos |

## Rotas usadas pela app

Todas começam por `/api`. As marcadas com 🔒 pedem o cabeçalho `Authorization: Bearer <access_token>`.

| Método e rota | O que faz |
|---|---|
| `POST /auth/register` | Cria conta: `email`, `password` (8 ou mais), `name`, `country`; telefone opcional |
| `POST /auth/login` | Inicia sessão: `email`, `password` |
| `POST /auth/refresh-token` | Renova a sessão: `refreshToken` |
| `POST /auth/logout` 🔒 | Termina a sessão |
| `GET /feed` | Sugestões: `islands`, `interests`, `limit` |
| `GET /islands` | Ilhas |
| `GET /places` | Lugares: `island`, `category`, `search`, `limit`, `offset` |
| `GET /places/:id` | Um lugar |
| `POST /places/:id/like` 🔒 | Gostar |
| `GET /places/:id/like/check` 🔒 | Saber se já gostaste |
| `GET /guides` | Guias: filtros e paginação |
| `GET /favorites` 🔒 | Lugares guardados |
| `POST /favorites/toggle` 🔒 | Guarda ou retira um lugar: `placeId` |
| `GET /favorites/check/:placeId` 🔒 | Saber se está guardado |

Há ainda `/profile`, `/preferences`, `/subscription`, `/shares`, `/chat`, `/public/stats` e `/admin` (esta só para
contas com o papel de administrador). As definições estão em [`src/routes/`](src/routes).

## Base de dados

| Comando | Para quê |
|---|---|
| `npm run migrate` | Aplica as migrações |
| `npm run migrate:rollback` | Desfaz o último grupo |
| `npm run seed` | Dados iniciais: lugares, guias de exemplo, ilhas, planos e interesses |

## Scripts

| Comando | Para quê |
|---|---|
| `npm run dev` | Desenvolvimento, com reinício automático |
| `npm run build` | Compila para `dist/` |
| `npm start` | Corre a versão compilada |
| `npm run secrets` | Mostra segredos JWT novos |

## Estrutura

```
src/
├── config/        Configuração, CORS e política de segredos
├── controllers/   Lógica de cada rota
├── database/      Migrações e dados iniciais
├── middleware/    Autenticação, validação e limites
├── routes/        Definição das rotas
├── services/      Tokens, notificações e outros serviços
└── index.ts       Arranque
scripts/           Geração de segredos e dados de lugares
```

## Segurança

Palavras-passe com bcrypt, rotação de tokens de renovação, limite de pedidos, cabeçalhos Helmet, CORS configurável e
validação das entradas. Nunca faças commit do `.env` nem de scripts com palavras-passe escritas no código.

## Licença

MIT
