# Documentação

Uma nota por alteração, em Markdown (`kebab-case.md`), organizada por tipo:

- `feature/`: capacidades novas da app.
- `fix/`: correções.
- `addons/`: dependências e ferramentas ligadas ao projeto.
- `design-system/`: regras visuais.

Cada nota descreve o estado no momento em que foi escrita. Para saber como arrancar o projeto hoje, lê o
[README principal](../README.md) e o [da API](../backend/README.md).

## Funcionalidades

| Nota | Assunto |
|---|---|
| [Escolha de idioma](feature/language-selection.md) | Traduções e primeiro arranque |
| [Boas-vindas](feature/onboarding-welcome-screen.md) | Interesses |
| [Conta](feature/auth.md) | Registo, início de sessão e tokens |
| [Ilhas e sugestões](feature/islands-and-feed.md) | Ecrã Descobrir e algoritmo |
| [Mapa, Ilhas, Viagem e Guia](feature/map-islands-trip-guide.md) | Os restantes separadores |

## Correções

| Nota | Assunto |
|---|---|
| [Sessão expirada](fix/session-expiry-and-refresh.md) | Renovação do token e limite de tempo dos pedidos |

## Ferramentas e desenho

| Nota | Assunto |
|---|---|
| [Backend](addons/backend-setup.md) | Origem da API e configuração na máquina original |
| [Tipografia e animações](addons/typography-and-motion.md) | Reanimated; as fontes que descreve foram depois trocadas por Inter |
| [Nocturne](design-system/nocturne.md) | Tema atual da app |
