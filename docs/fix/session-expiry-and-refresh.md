# Sessão expirada e renovação do token

- **Sessão expirada ficava presa:** os tokens eram apagados mas a app continuava «com sessão», e a Viagem só dava
  erro. Agora `api/client.ts` avisa (`onSessionExpired`) e `auth/useAuth.ts` volta ao ecrã de entrada. Um erro
  temporário do servidor não termina a sessão.
- **Renovar no mesmo segundo falhava:** o JWT de renovação saía igual ao anterior e violava a chave única de
  `refresh_tokens.token_hash`. Passou a ter um `jti` único (`backend/src/services/TokenService.ts`).
- **A resposta expunha SQL:** a falha de renovação devolvia a mensagem interna; agora é genérica.
- **Pedidos sem limite de tempo:** passam a desistir ao fim de 15 s, com botão para tentar de novo.

O backend antigo (`krioltur/backend`) tem a mesma origem e não foi alterado.
