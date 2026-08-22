FROM node:20-alpine

WORKDIR /app

# Copiar package files

COPY package\*.json ./

# Instalar dependências

RUN npm ci

# Copiar código

COPY . .

# Build TypeScript

RUN npm run build

# Expor porta

EXPOSE 3000

# Comando padrão

CMD ["npm", "start"]
