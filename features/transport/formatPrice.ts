/** "1 300 CVE" — grouped by the app language, no decimals (Nha Terra rounds to 50 CVE). */
export function formatPrice(price: number, currency: string, locale: string): string {
  try {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(price)} ${currency}`;
  } catch {
    return `${Math.round(price)} ${currency}`;
  }
}
