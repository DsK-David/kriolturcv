# Mapa, Ilhas, Viagem e Guia

Os quatro separadores que mostravam «Brevemente» passaram a funcionar com dados do backend. A app antiga
(`krioltur/mobile`) serviu de referência para os fluxos.

| Separador | Ecrã | Dados |
|---|---|---|
| Ilhas | `screens/IslandListScreen.tsx` | `GET /islands`, `GET /places?limit=100` |
| Mapa | `screens/MapScreen.tsx` | `GET /places?limit=100` |
| Viagem | `screens/TripScreen.tsx` | `GET /favorites`, `POST /favorites/toggle` |
| Guia | `screens/GuideListScreen.tsx`, `GuideDetailScreen.tsx` | `GET /guides` |

## Mapa
`react-native-maps` (Apple Maps no iOS, incluído no Expo Go). Filtros por ilha e categoria; o mapa enquadra o que
está visível. Os lugares carregam independentemente da localização. A posição só é pedida no botão da mira, com
limite de 8 s, e fora de Cabo Verde mostra o arquipélago. «Como chegar» abre a app de mapas do telemóvel.

Numa build Android própria falta a chave do Google Maps (plugin `react-native-maps` no `app.json`).

## Navegação
`screens/MainShell.tsx` mantém uma pilha de detalhes por cima dos separadores: «voltar» regressa ao ecrã anterior e o
mapa conserva a posição.

## Correr nesta máquina
A porta 3000 está ocupada por outro projeto, por isso o backend corre na 3005 e o Metro na 8082
(`.claude/launch.json`). A app lê o endereço de `.env.local` (não versionado):
`EXPO_PUBLIC_API_URL=http://localhost:3005/api`. Num telemóvel físico, usar o IP do Mac em vez de `localhost`.
