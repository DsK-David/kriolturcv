# Onboarding — Welcome screen

## O que é

Primeira tela do onboarding, recriada a partir do design no Figma (`krioltur`, frame "Welcome" / A1 no screen board). Capa em **carrossel de fotos** (auto-play, com paginação) e degradê para o fundo escuro do app, saudação animada trocando de idioma, subtítulo, chips de interesse selecionáveis e botão de continuar.

## Estrutura de arquivos

```
theme/
  colors.ts / spacing.ts / typography.ts / index.ts
components/
  HeroBackground.tsx      # carrossel de fotos (crossfade + paginação); sem `sources`, cai num degradê "sunset" de placeholder
  ProgressDots.tsx         # indicador de dots — hoje usado só pela paginação do carrossel nesta tela
  RotatingGreeting.tsx      # "Bem vindo" alternando idioma (ver `content/greetings.ts`)
  CrossfadeText.tsx          # motor de transição de texto (ver docs/addons/typography-and-motion.md)
  InterestChip.tsx            # chip selecionável com ícone (Ionicons / MaterialCommunityIcons)
  PrimaryButton.tsx            # botão outline padrão do app
content/
  greetings.ts             # lista de "welcome" em pt/en/fr/kea/es usada pelo RotatingGreeting
screens/
  WelcomeScreen.tsx
assets/
  welcome.jpg / slide2.jpg / slide3.jpg   # fotos do carrossel
```

## Carrossel de fotos

`HeroBackground` recebe `sources: ImageSourcePropType[]` (hoje: `welcome.jpg`, `slide2.jpg`, `slide3.jpg`). A cada 5s avança para a próxima foto com crossfade (900ms, `cubic-bezier(0.4,0,0.2,1)` — mesma família de easing "Premium/tranquilo" usada no resto do app). A paginação (dots) reaproveita o componente `ProgressDots` já existente, sobreposta no canto inferior esquerdo da foto — os dots são clicáveis (`onDotPress`), tocar num deles pula direto pra aquela foto. O timer de autoplay reinicia a cada troca de `activeIndex` (autoplay ou toque manual), então um toque sempre garante os 5s inteiros antes do próximo avanço automático.

Havia também um `ProgressDots` separado logo abaixo da foto (indicador de "passo 1 de 3" do onboarding, de antes do carrossel existir) — foi removido porque ficava visualmente idêntico e empilhado bem em cima da paginação do carrossel, lendo como duplicado. Quando as próximas telas do onboarding forem construídas, um indicador de progresso do fluxo deve voltar, mas com um tratamento visual que o diferencie claramente da paginação do carrossel (posição, tamanho ou estilo distintos).

Sem `sources` (array vazio/omitido), cai no degradê "sunset" sintético de placeholder — útil para outras telas do onboarding que ainda não têm fotos definidas.

## Saudação animada multi-idioma

O título "Bem vindo" não é mais uma string fixa: `RotatingGreeting` troca a palavra a cada ~2.2s entre `content/greetings.ts` (Português, English, Français, Kriolu — `kea`, e Español), usando a transição já construída em `CrossfadeText`. Isso é puramente decorativo/ambiente — não tem relação com o idioma que o usuário escolheu no modal de seleção; é uma vitrine das línguas que o app fala.

**Nota**: isso substitui a decisão anterior de "Bem vindu" como conteúdo fixo em Kriolu (ver histórico em [`language-selection.md`](./language-selection.md#conteúdo-fixo-em-kriolu) — essa seção ficou desatualizada nesse ponto específico, o resto continua válido).

## Outras notas

- Chips e demais textos passam por `t()` do `react-i18next` (ver `language-selection.md`).
