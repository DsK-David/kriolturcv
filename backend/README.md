# Krioltur Backend API

Backend Node.js com autenticação JWT e A2F via Expo Push Notifications.

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20+
- MySQL 8.0+
- npm

### Instalação

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais

# Rodar migrations
npm run migrate

# Popular dados iniciais
npm run seed

# Iniciar servidor de desenvolvimento
npm run dev
```

## 🐳 Docker

```bash
# Na raiz do projeto
docker-compose up -d

# Rodar migrations no container
docker-compose exec backend npm run migrate

# Rodar seeds
docker-compose exec backend npm run seed
```

Serviços:

- **Backend API**: http://localhost:3000
- **MySQL**: localhost:3306
- **Adminer**: http://localhost:8080

## 📚 API Endpoints

### Autenticação

#### POST `/api/auth/register`

Registrar novo usuário

```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "name": "João Silva",
  "phone": "+238 555 1234",
  "expoPushToken": "ExponentPushToken[...]"
}
```

#### POST `/api/auth/login`

Login (envia código OTP via push)

```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "expoPushToken": "ExponentPushToken[...]"
}
```

#### POST `/api/auth/verify-otp`

Verificar código A2F

```json
{
  "userId": 1,
  "code": "123456"
}
```

#### POST `/api/auth/refresh-token`

Renovar access token

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST `/api/auth/logout`

Logout (requer autenticação)

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Lugares Turísticos

#### GET `/api/places`

Listar lugares
Query params: `island`, `category`, `search`, `limit`, `offset`

#### GET `/api/places/:id`

Detalhes de um lugar

#### POST `/api/places/:id/like`

Adicionar like

### Guias

#### GET `/api/guides`

Listar guias
Query params: `island`, `availability`, `verified`, `limit`, `offset`

#### GET `/api/guides/:id`

Detalhes de um guia

### Favoritos (autenticado)

#### GET `/api/favorites`

Listar favoritos do usuário

#### POST `/api/favorites/toggle`

Adicionar/remover favorito

```json
{
  "placeId": 1
}
```

#### GET `/api/favorites/check/:placeId`

Verificar se lugar está favoritado

### Perfil (autenticado)

#### GET `/api/profile`

Obter perfil do usuário

#### PATCH `/api/profile`

Atualizar perfil

```json
{
  "name": "Novo Nome",
  "phone": "+238 555 9999",
  "avatarUrl": "https://..."
}
```

## 🔐 Autenticação

Todas as rotas autenticadas requerem header:

```
Authorization: Bearer <access_token>
```

Tokens JWT:

- **Access Token**: expira em 15 minutos
- **Refresh Token**: expira em 7 dias

## 🔔 Push Notifications

A2F utiliza Expo Push Notifications. Configurar `EXPO_ACCESS_TOKEN` no `.env`.

Formato da notificação:

```json
{
  "title": "Krioltur - Código de Verificação",
  "body": "Seu código de verificação é: 123456",
  "data": {
    "type": "otp",
    "code": "123456"
  }
}
```

## 🗄️ Banco de Dados

### Migrations

```bash
# Rodar migrations
npm run migrate

# Rollback última migration
npm run migrate:rollback
```

### Seeds

```bash
# Popular dados iniciais
npm run seed
```

Dados incluídos:

- 12 pontos turísticos
- 5 guias turísticos

## 🧪 Scripts

```bash
npm run dev          # Desenvolvimento com nodemon
npm run build        # Build TypeScript
npm start            # Produção
npm run lint         # ESLint
npm run migrate      # Rodar migrations
npm run seed         # Popular dados
```

## 📁 Estrutura

```
backend/
├── src/
│   ├── config/           # Configurações
│   ├── controllers/      # Controladores de rotas
│   ├── database/
│   │   ├── migrations/   # Migrations Knex
│   │   └── seeds/        # Seeds
│   ├── middleware/       # Middlewares
│   ├── routes/           # Definição de rotas
│   ├── services/         # Lógica de negócio
│   └── index.ts          # Entry point
├── .env.example
├── package.json
└── tsconfig.json
```

## 🔒 Segurança

- Senhas com bcrypt (12 salt rounds)
- JWT com secrets fortes
- Rate limiting (100 req/15min global, 5 tentativas login/15min)
- Helmet para headers de segurança
- CORS configurável
- Validação de inputs com express-validator
- OTP expira em 5 minutos, máx 3 tentativas

## 📄 Licença

MIT
