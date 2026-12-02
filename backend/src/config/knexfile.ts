import type { Knex } from "knex";
import { config } from "./index";

const knexConfig: { [key: string]: Knex.Config } = {
  development: {
    client: "mysql2",
    connection: {
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
      charset: "utf8mb4",
    },
    migrations: {
      directory: "../database/migrations",
      extension: "ts",
    },
    seeds: {
      directory: "../database/seeds",
      extension: "ts",
    },
    pool: {
      min: 2,
      max: 10,
    },
  },

  test: {
    client: "mysql2",
    connection: {
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: process.env.DB_TEST_NAME || `${config.database.database}_test`,
      charset: "utf8mb4",
    },
    migrations: {
      directory: "../database/migrations",
      extension: "ts",
    },
    seeds: {
      directory: "../database/seeds",
      extension: "ts",
    },
    pool: {
      min: 1,
      max: 5,
    },
  },

  production: {
    client: "mysql2",
    connection: {
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
      charset: "utf8mb4",
      // Só desative a validação do certificado (DB_SSL_REJECT_UNAUTHORIZED=false)
      // se o provedor de MySQL usar CA auto-assinada sem suporte a `ca` explícito.
      ssl: {
        rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
      },
    },
    migrations: {
      directory: "../database/migrations",
      extension: "ts",
    },
    seeds: {
      directory: "../database/seeds",
      extension: "ts",
    },
    pool: {
      min: 2,
      max: 20,
    },
  },
};

export default knexConfig;
