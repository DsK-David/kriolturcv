/**
 * Content that always renders in Kriolu, regardless of the selected app
 * language. Kriolu isn't a selectable language yet — until it is, these
 * strings live here instead of in `i18n/locales/*`, and only the paired
 * `glossKey` (the translated gloss shown next to it) goes through i18next.
 */

/** Discover screen search placeholder — kept in Kriolu regardless of app language. */
export const searchPlaceholder = 'Kel bo krê? Trails, kite, morna…';

export type KriouluPhrase = {
  kriolu: string;
  glossKey: string;
};

export const kriouluPhrases: KriouluPhrase[] = [
  { kriolu: 'Bo bem-bindu', glossKey: 'phrases.welcome' },
  { kriolu: 'Modi ki bu sta?', glossKey: 'phrases.howAreYou' },
  { kriolu: 'N sta dretu', glossKey: 'phrases.imGood' },
  { kriolu: 'Kantu ki e?', glossKey: 'phrases.howMuch' },
  { kriolu: 'Obrigadu / Obrigada', glossKey: 'phrases.thankYou' },
  { kriolu: 'Txiga di leve', glossKey: 'phrases.takeItEasy' },
];
