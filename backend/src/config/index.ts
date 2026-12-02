import dotenv from "dotenv";
import path from "path";
import { assertStrongJwtSecrets } from "./secretPolicy";

// Carrega o .env da raiz do backend
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

interface JWTConfig {
  secret: string;
  refreshSecret: string;
  accessExpiration: string;
  refreshExpiration: string;
}

interface Config {
  env: string;
  port: number;
  apiPrefix: string;
  database: {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
  };
  jwt: JWTConfig;
  expo: {
    accessToken: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  otp: {
    expirationMinutes: number;
    maxAttempts: number;
  };
  loginSession: {
    expirationMinutes: number;
  };
  showDebugOtp: boolean;
  requireTwoFactor: boolean;
  google: {
    clientId: string;
  };
  publicApi: {
    statsKey: string;
  };
  directions: {
    orsApiKey: string;
  };
  nhaTerra: {
    enabled: boolean;
    apiUrl: string;
    partnerKey: string;
  };
}

const nodeEnv = process.env.NODE_ENV || "development";

// Fail-fast de segurança: os segredos JWT devem existir e ser fortes em
// QUALQUER ambiente (dev incluso). Um segredo fraco/placeholder permite forjar
// tokens e assumir contas — nunca subimos o servidor nesse estado.
const jwtSecret = process.env.JWT_SECRET ?? "";
const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET ?? "";
assertStrongJwtSecrets(jwtSecret, jwtRefreshSecret);

export const config: Config = {
  env: nodeEnv,
  port: parseInt(process.env.PORT || "3000", 10),
  apiPrefix: process.env.API_PREFIX || "/api",

  database: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306", 10),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "kriolturcv",
  },

  jwt: {
    secret: jwtSecret,
    refreshSecret: jwtRefreshSecret,
    accessExpiration: process.env.JWT_ACCESS_EXPIRATION || "15m",
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || "7d",
  },

  expo: {
    accessToken: process.env.EXPO_ACCESS_TOKEN || "",
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100", 10),
  },

  otp: {
    expirationMinutes: parseInt(process.env.OTP_EXPIRATION_MINUTES || "5", 10),
    maxAttempts: parseInt(process.env.OTP_MAX_ATTEMPTS || "3", 10),
  },

  loginSession: {
    expirationMinutes: parseInt(
      process.env.LOGIN_SESSION_EXPIRATION_MINUTES || "5",
      10
    ),
  },

  showDebugOtp: process.env.SHOW_DEBUG_OTP === "true",

  // Off by default for kriolturcv — see .env.example for rationale.
  requireTwoFactor: process.env.REQUIRE_2FA === "true",

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
  },

  publicApi: {
    statsKey: process.env.PUBLIC_STATS_API_KEY || "change-this-public-stats-key",
  },

  directions: {
    // Optional: GetRouteUseCase falls through to the keyless OSRM demo server
    // when this is empty, so directions still work before you've signed up.
    orsApiKey: process.env.ORS_API_KEY || "",
  },

  // "Request a ride" via Nha Terra. Server-to-server: the partner key lives
  // only here, never in the app. Off unless URL and key are both set;
  // NHATERRA_ENABLED=false is the kill switch.
  nhaTerra: {
    enabled:
      process.env.NHATERRA_ENABLED !== "false" &&
      !!process.env.NHATERRA_API_URL &&
      !!process.env.NHATERRA_PARTNER_KEY,
    apiUrl: process.env.NHATERRA_API_URL || "",
    partnerKey: process.env.NHATERRA_PARTNER_KEY || "",
  },
};
