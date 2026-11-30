# Krioltur · App

**Cabo Verde, à tua maneira.** Aplicação para iPhone e Android que junta os lugares das ilhas no mapa, o caminho até
lá e guias locais com quem combinar a visita.

> Em desenvolvimento. Ainda não está publicada nas lojas.

## O que faz

| Separador | O que encontras |
|---|---|
| **Descobrir** | Saudação, ilhas, pesquisa de lugares e sugestões conforme os interesses escolhidos |
| **Ilhas** | Uma página por ilha, com a vila principal e os seus lugares |
| **Mapa** | Lugares filtrados por ilha e categoria; «Como chegar» abre a app de mapas do telemóvel |
| **Viagem** | Os lugares guardados (precisa de sessão iniciada) |
| **Guia** | Guias locais com especialidades, línguas e disponibilidade; contacto por WhatsApp ou telefone |

Antes dos separadores há a escolha de idioma (**português**, **inglês** ou **francês**), o registo ou início de sessão
e dois passos de boas-vindas (interesses e ilhas), que podem ser saltados.

## Tecnologia

- [Expo](https://docs.expo.dev/versions/v54.0.0/) SDK 54 · React Native 0.81 · React 19 · TypeScript
- `react-native-maps`, `react-native-reanimated`, `phosphor-react-native`
- `i18next` para as traduções · `expo-secure-store` para os tokens
- API em Node.js, Express e MySQL, na pasta [`backend/`](backend/README.md)

## Arrancar

Precisas de Node.js 20 ou superior, MySQL 8 (ou Docker) e do Expo Go para SDK 54, ou de um simulador.

### 1. API

Segue o [README do backend](backend/README.md). No fim tens a API a responder em `http://localhost:3000/api`.

### 2. App

Na raiz do projeto:

```bash
npm install
```

Diz à app onde está a API, num ficheiro `.env.local` (não é versionado e sobrepõe-se ao `.env`):

```bash
echo "EXPO_PUBLIC_API_URL=http://localhost:3000/api" > .env.local
```

- **Simulador iOS:** `localhost` serve.
- **Telemóvel físico:** usa o IP do computador na rede local, por exemplo `http://192.168.1.10:3000/api`.
- **Emulador Android:** usa `http://10.0.2.2:3000/api`.

```bash
npm start
```

| Comando | Para quê |
|---|---|
| `npm start` | Servidor de desenvolvimento do Expo |
| `npm run ios` | Abre no simulador iOS |
| `npm run android` | Abre no emulador Android |
| `npx tsc --noEmit` | Verifica os tipos |

Uma build Android própria precisa de uma chave do Google Maps (plugin `react-native-maps` no `app.json`). No Expo Go
não é preciso.

## Estrutura

```
App.tsx          Fluxo: idioma → conta → boas-vindas → separadores
screens/         Ecrãs
components/      Componentes partilhados
api/             Chamadas à API
auth/            Sessão e tokens
hooks/           Estado e carregamento de dados
i18n/            Traduções (pt-PT, en, fr)
content/         Frases fixas em crioulo
data/            Ilhas e países
theme/           Cores, tipografia e espaçamento
lib/             Utilitários
backend/         API e base de dados
docs/            Notas sobre cada alteração
```

## Desenho

A app usa o tema escuro **Nocturne** (acento violeta e fonte Inter): ver
[`docs/design-system/nocturne.md`](docs/design-system/nocturne.md). A identidade visual da marca (logótipo, cores
azul e areia, Fraunces e DM Sans) é usada no site e ainda não foi aplicada à app.

## Por fazer

- «Continuar com Google» e «Continuar com Apple» ainda são botões sem ligação.
- Confirmação em dois passos desligada (`REQUIRE_2FA=false`) até haver notificações push na app.
- Não há testes automáticos.
- Confirmar a licença e o crédito das fotografias em `assets/` antes de publicar.

## Mais

- [Documentação](docs/README.md)
- O site de apresentação vive num repositório próprio, `krioltur-site`.

Um produto da [Tenniva](https://tenniva.cv/produtos/krioltur).
