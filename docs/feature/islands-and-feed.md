# Ilhas + Feed / Algoritmo de recomendação

## O que é

Depois do login, a tela "Which islands?" (Step 2 de 3) deixa o usuário escolher as ilhas que já sabe que vai visitar, ou **Explore** (sem ilha específica, quer ver tudo). Essa escolha + os interesses da Welcome screen viram os parâmetros do feed que alimenta a tela Discover (Home).

## Tela de ilhas

`screens/IslandsScreen.tsx` — grade 2 colunas com as 6 ilhas de `data/islands.ts` (`FEATURED_ISLANDS`), mais um cartão **Explore** full-width abaixo, mutuamente exclusivo com as ilhas específicas (`components/IslandOptionCard.tsx`, mesma linguagem visual dos cartões de idioma).

**Pré-seleção por geolocalização**: ao montar, pede permissão de localização (`expo-location`) e, se concedida, calcula a ilha mais próxima (`findNearestIsland` em `data/islands.ts`, distância euclidiana simples — não precisa de haversine real na escala de uma ilha) e pré-marca ela. Não bloqueante: sem permissão ou sem GPS, simplesmente não pré-seleciona nada — o usuário escolhe manualmente igual antes.

## Persistência

`hooks/useOnboardingSelections.ts` — mesmo padrão do idioma (AsyncStorage), guarda `{interests, islands}` só quando o usuário chega ao fim do fluxo de ilhas (continuar ou pular) — `App.tsx` segura os interesses da Welcome screen em estado local (`pendingInterests`) até esse ponto, pra só persistir uma vez com o resultado completo dos dois passos.

## Algoritmo (backend)

`GET /feed?islands=Fogo,Sal&interests=trails,diving` (`backend/src/controllers/FeedController.ts`):

- **`islands` ausente ou `"explore"`**: sem filtro de ilha.
- **`interests` ausente/vazio**: sem pontuação por interesse.
- **Nenhum dos dois** (pulou as duas telas): resultado embaralhado no banco (`ORDER BY RAND()`) — o "aleatório sem padrão por pessoa" pedido: mesmo tipo de aleatoriedade pra qualquer um que pule, não é um perfil por usuário.
- **Só ilha(s)**: filtra por ilha, ordena por rating.
- **Interesses presentes**: busca um pool maior (até 100), pontua cada lugar pela sobreposição entre `tourist_places.interest_tags` e os interesses pedidos, desempate por rating, corta pro `limit` pedido.

`interest_tags` (coluna JSON nova em `tourist_places`) foi populada num primeiro passe automático a partir da `category` existente (seed `007_backfill_interest_tags.ts`):

```
praia     → diving, kite-surf
montanha  → trails
natureza  → trails, diving
historia  → family-roots
cultura   → family-roots, morna-food
```

Isso é um ponto de partida, não o mapeamento final — os ~44 lugares existentes podem (e devem) ser retagueados à mão com o tempo, editando a coluna direto.

## Discover screen (Home)

`screens/HomeScreen.tsx`, seguindo o design real do Figma (não mais a versão mínima):

- **Saudação**: `t('home.greeting', {name})` — traduz conforme o idioma escolhido (en/fr/pt-PT), nome vem de `useAuth().user`. Diferente da saudação da Welcome screen (`RotatingGreeting`), que é uma vitrine de idiomas de propósito — esta aqui é conteúdo de UI normal, não deve ficar presa em Kriolu.
- **Headline dinâmica**: varia conforme a escolha de ilhas do onboarding — `home.headline.someIslands` (com contagem, plural via i18next `_one`/`_other`), `.explore`, ou `.generic` se pulou tudo.
- **Barra de busca**: placeholder fixo em Kriolu (`content/kriolu.ts`, `searchPlaceholder`, "Kel bo krê? Trails, kite, morna…") — visual apenas por enquanto, não há endpoint de busca ainda.
- **Ícones de coração/engrenagem** (favoritos/config): visuais, mostram "Coming soon" ao tocar — mesmo padrão dos botões mock de Google/Apple do login.
- **"Nossas ilhas"**: carrossel horizontal via `GET /islands` (`backend/src/controllers/IslandsController.ts`) — filtra pelas ilhas escolhidas no onboarding se específicas, senão mostra as 6 `featured`. Fotos vêm de `island.photo_url` (populado no seed `006_islands.ts`, Wikimedia Commons — mesma fonte do mockup) — não há mapeamento de foto no cliente, só um fallback local (`assets/welcome.jpg`) pro caso (hoje não deveria acontecer) de `photo_url` vir nulo.
- **"Djunta-mó picks"**: lista do resultado de `GET /feed` (mesmo algoritmo documentado acima), renderizado como `components/ExperienceCard.tsx`. O Figma mostra duração/dificuldade por item (ex. "6h · Hard · €48") — esses campos **não existem** no schema (`tourist_places` não tem duração nem dificuldade), então o card mostra só o que é real: foto, ilha, nome, rating, `entry_price`. Nada foi inventado pra preencher a lacuna visual.

### Barra de navegação inferior

`components/BottomTabBar.tsx` + `screens/MainShell.tsx` — 5 abas (Discover/Islands/Map/Trip/Guide) espelhando o Figma. Só **Discover** é funcional (`HomeScreen`); as outras 4 mostram `components/PlaceholderScreen.tsx` ("Coming soon") — não existe tela de Mapa, Trip ou Guia construída ainda.

### Fora do escopo por enquanto

- **"Your Plan · Day X of Y"** (o card de itinerário do dia, no meio do Figma) foi **omitido** — não existe modelo de dados de viagem/itinerário no backend (nenhuma tabela de "trip" ou "day plan"). Fabricar esse card com dado falso pareceu pior que simplesmente não mostrar; vira trabalho futuro quando houver uma feature de planejamento de viagem de verdade.
- Busca, favoritos e configurações são só UI, sem backend por trás.
