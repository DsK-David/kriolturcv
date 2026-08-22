#!/usr/bin/env node
/**
 * Gera segredos JWT fortes (64 bytes, base64) para o backend.
 *
 * Uso: npm run secrets
 *
 * O script apenas imprime os valores — copie-os para o seu `.env`:
 *   JWT_SECRET=<access>
 *   JWT_REFRESH_SECRET=<refresh>
 *
 * Os segredos nunca são persistidos por este script (nada é gravado em disco).
 */
import crypto from "node:crypto";

function generateSecret() {
  return crypto.randomBytes(48).toString("base64");
}

const access = generateSecret();
const refresh = generateSecret();

console.log("Copie estes valores para o seu backend/.env:\n");
console.log(`JWT_SECRET=${access}`);
console.log(`JWT_REFRESH_SECRET=${refresh}`);
console.log(
  `\nPronto: ${access.length} chars cada. Rotacione sempre que suspeitar de vazamento.`
);
