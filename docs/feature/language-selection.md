# Seleção de idioma global (i18n)

## O que é

No primeiro uso, antes de qualquer tela aparecer, um modal pede ao usuário para escolher o idioma do app: **English**, **Français** ou **Português (pt-PT)**. A escolha é salva no dispositivo e passa a valer em todas as telas — nenhuma tela tem texto hardcoded, tudo passa por um sistema de tradução central (`i18next`).

Kriolu **não** é um idioma selecionável ainda, mas o glossário de frases sempre aparece em Kriolu, independente do idioma escolhido — ver seção [Conteúdo fixo em Kriolu](#conteúdo-fixo-em-kriolu).

## Dependências adicionadas

- `i18next`, `react-i18next` — motor de tradução e hook `useTranslation()`.
- `expo-localization` — lê o idioma configurado no dispositivo.
- `@react-native-async-storage/async-storage` — persiste a escolha do usuário entre sessões.

## Estrutura de arquivos

```
i18n/
  index.ts              # inicializa o i18next com os 3 idiomas
  detectLocale.ts        # mapeia o locale do dispositivo -> 'en' | 'fr' | 'pt-PT'
  locales/
    en.json
    fr.json
    pt-PT.json
content/
  kriolu.ts               # strings fixas em Kriolu (não passam pelo i18next)
components/
  LanguageSelectionModal.tsx
  LanguageOptionCard.tsx    # cartão de opção com badge, nome e checkmark animado
  CrossfadeText.tsx          # troca de texto com transição (ver docs/addons)
hooks/
  useAppLanguage.ts        # estado do idioma atual + persistência
```

## Fluxo

1. `App.tsx` monta e chama `useAppLanguage()`, que lê a chave `user-language` do AsyncStorage.
2. **Se já existe idioma salvo**: aplica direto (`i18n.changeLanguage`) e renderiza `WelcomeScreen` normalmente.
3. **Se não existe** (primeiro uso): `WelcomeScreen` não é montada; em vez disso, `LanguageSelectionModal` é exibido em tela cheia, com a opção correspondente ao locale do dispositivo **pré-selecionada** (mapeada em `detectLocale.ts` — `pt*` → `pt-PT`, `fr*` → `fr`, qualquer outro → `en`). O usuário pode trocar a seleção, mas precisa tocar em "Continuar" para confirmar — o modal nunca fecha sozinho.
4. Ao confirmar, `useAppLanguage().setLanguage()` grava a escolha no AsyncStorage e chama `i18n.changeLanguage()`. A partir daí `hasSelectedLanguage` fica `true` e o app renderiza normalmente.
5. Qualquer componente lê o idioma atual e traduz textos com `const { t } = useTranslation()` — não é preciso passar idioma via props.

## Conteúdo fixo em Kriolu

Algumas strings da UI devem sempre aparecer em Kriolu, não importa o idioma escolhido (ex.: o glossário de frases tipo "Bo bem-bindu"). Essas strings **não** entram nos arquivos `i18n/locales/*.json`; ficam em `content/kriolu.ts` como constantes.

(A saudação "Bem vindo" da Welcome screen deixou de ser conteúdo fixo em Kriolu — agora é uma animação que roda por 5 idiomas, incluindo Kriolu como uma das paradas. Ver [`onboarding-welcome-screen.md`](./onboarding-welcome-screen.md#saudação-animada-multi-idioma).) Quando uma frase em Kriolu precisa de uma "tradução"/gloss ao lado (ex.: "Bo bem-bindu — Welcome"), só a gloss é uma chave de tradução (`glossKey`) — a frase em Kriolu em si é fixa.

Isso deixa o caminho pronto para quando o Kriolu virar um idioma selecionável de verdade: hoje ele já convive como conteúdo fixo, sem estar acoplado ao i18next.

## Como adicionar uma nova string traduzível

1. Adicionar a chave nos 3 arquivos em `i18n/locales/` (`en.json`, `fr.json`, `pt-PT.json`).
2. Usar `t('secao.chave')` no componente.
3. Nunca deixar string literal direto no JSX, exceto conteúdo marcado como fixo em Kriolu (`content/kriolu.ts`).

## Como adicionar um novo idioma

1. Criar `i18n/locales/<código>.json` com todas as chaves existentes.
2. Registrar em `i18n/index.ts` (`resources`).
3. Adicionar à lista `SUPPORTED_LANGUAGES` e ao `switch` de `detectDeviceLanguage()` em `i18n/detectLocale.ts`.
4. Adicionar a opção em `LANGUAGE_OPTIONS` no `LanguageSelectionModal.tsx`.

## Decisões em aberto / assumidas

- Fallback para locales de dispositivo fora dos 3 suportados: cai em **inglês**.
- Variante do português: **pt-PT** (não pt-BR).
- O modal sempre exige confirmação explícita ("Continuar"); nunca fecha sozinho mesmo com a pré-seleção.

## Redesign visual + preview ao vivo

O modal foi refeito com `/frontend-design`, `/ui-ux-pro-max` e `/motion-design` (ver [`typography-and-motion.md`](../addons/typography-and-motion.md) para a base de fontes/animação):

- **Tipografia**: título em Fraunces (display, editorial) + corpo/labels em Manrope — ver `theme/typography.ts`.
- **Composição**: eyebrow "Krioltur" fixo no topo, glow atmosférico sutil (dois círculos translúcidos, tom violeta do próprio `colors.accent`) em vez de fundo liso, cartões de idioma com badge circular (`EN`/`FR`/`PT`) + nome nativo + checkmark animado (`components/LanguageOptionCard.tsx`).
- **Preview ao vivo**: ao tocar numa opção (antes de confirmar), o título, subtítulo e o texto do botão "Continuar" mudam imediatamente para o idioma tocado — ex.: tocar em "Français" faz o título virar "Choisissez votre langue" na hora. Isso é lido direto dos JSONs de tradução (`PREVIEW_COPY` em `LanguageSelectionModal.tsx`), **sem** chamar `i18n.changeLanguage()` — o idioma real do app só muda quando o usuário confirma com "Continuar". Ver [`useAppLanguage.ts`](../../hooks/useAppLanguage.ts).
- **Motion**: a troca de texto usa `CrossfadeText` (fade + leve subida, saída mais curta que entrada). Os cartões têm feedback de toque (scale 0.97 no press) e o checkmark do idioma selecionado entra com `ZoomIn`/sai com `ZoomOut` (Reanimated layout animations).
