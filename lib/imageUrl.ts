// Unsplash serves full-resolution originals (often several MB) by default —
// requesting them at card/thumbnail size makes them slow to appear even on
// a decent connection. This asks Unsplash's own image API for a size that
// actually matches what the screen renders (at 2x for crisp Retina display).
// URLs from any other host pass through untouched.
export function optimizedImageUrl(url: string, width: number): string {
  if (!url.includes('images.unsplash.com')) {
    return url;
  }
  const target = Math.round(width * 2);
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}auto=format&fit=crop&w=${target}&q=70`;
}
