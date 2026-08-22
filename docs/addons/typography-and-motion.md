# Tipografia e animações (Fraunces/Manrope + Reanimated)

## O que foi adicionado

- **Fontes**: `@expo-google-fonts/fraunces` (display, editorial/travel) + `@expo-google-fonts/manrope` (corpo/UI). Substituem a fonte padrão do sistema para dar identidade visual própria ao app — evita a estética genérica de apps que usam a fonte default do SO em tudo.
- **`react-native-reanimated` (v4) + `react-native-worklets`**: motor de animação que roda na UI thread (sem travar durante o JS thread ocupado), usado para as transições de texto e feedback de toque.

## Como usar as fontes

```ts
import { fonts } from './theme';
// fonts.display        -> Fraunces_600SemiBold (títulos)
// fonts.displayMedium   -> Fraunces_500Medium
// fonts.body / bodyMedium / bodySemiBold / bodyBold -> Manrope
```

As fontes são carregadas uma vez em `App.tsx` via `useFonts()` (dos pacotes `@expo-google-fonts/*`); o app não renderiza nada até elas (e o idioma salvo) estarem prontos.

**Escopo atual**: por enquanto só a tela de seleção de idioma usa `fonts.display` (Fraunces) no título. A `WelcomeScreen` ainda usa a fonte padrão do sistema — adotar Fraunces lá também é um follow-up natural, não incluído aqui para não expandir o escopo do que foi pedido.

## Setup do Reanimated (importante para builds nativas)

- `babel.config.js` foi criado (não existia antes) com `presets: ['babel-preset-expo']` e `plugins: ['react-native-worklets/plugin']` — obrigatório para o Reanimated 4 funcionar.
- `babel-preset-expo` foi adicionado como devDependency direta (antes só existia aninhado dentro de `expo/node_modules`, não resolvível a partir da raiz do projeto).
- **Reanimated 4 exige a New Architecture do React Native.** O Expo SDK 54 já usa a New Architecture por padrão (sem flag extra em `app.json`), então isso deve funcionar sem configuração adicional — mas é a causa mais provável de erro nativo se algo quebrar depois de um `expo prebuild`/build de produção.

## `CrossfadeText`

`components/CrossfadeText.tsx` — troca o conteúdo de um `<Text>` com fade + leve deslocamento vertical em vez de trocar instantaneamente. Saída mais curta que entrada (120ms saindo, 240ms entrando), seguindo a regra de motion "enter > exit". Usado para qualquer texto que precisa reagir a uma mudança de estado ao vivo (hoje: título/subtítulo/botão da tela de idioma).
