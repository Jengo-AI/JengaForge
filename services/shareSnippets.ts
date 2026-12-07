// Share links are for pages and images served by JengaForge, not arbitrary URLs.
export function sameOriginShareUrl(value: string | undefined, base: string, fallback: string): string {
  const baseUrl = new URL(base);
  try {
    const url = new URL(value || fallback, baseUrl);
    if ((url.protocol === 'https:' || url.protocol === 'http:') &&
        url.origin === baseUrl.origin && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Fall back to a known local path.
  }
  return new URL(fallback, baseUrl).href;
}

const htmlEntities: Record<string, string> = {
  '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;',
};
const html = (value: string) => value.replace(/[&"'<>]/g, char => htmlEntities[char]);

export function buildShareSnippets(title: string, url: string, image: string, base: string) {
  const text = (title.trim().replace(/\s+/g, ' ') || 'JengaForge') + ' on JengaForge';
  const safeUrl = sameOriginShareUrl(url, base, '/');
  const safeImage = sameOriginShareUrl(image, base, '/social-card.png');
  // Encode Markdown punctuation as entities so titles are always inert text.
  const alt = text.replace(/[^\p{L}\p{N} ]/gu, char => '&#' + char.codePointAt(0) + ';');
  const destination = safeUrl.replace(/&/g, '&amp;').replace(/[()<>\\]/g, char =>
    '%' + char.charCodeAt(0).toString(16).toUpperCase());
  const badge = 'https://img.shields.io/badge/JengaForge-View%20on%20JengaForge-FFD100?style=flat-square';
  return {
    markdownSnippet: '[![' + alt + '](' + badge + ')](<' + destination + '>)',
    htmlEmbedSnippet: '<a href="' + html(safeUrl) + '" target="_blank" rel="noopener noreferrer"><img src="' +
      html(safeImage) + '" alt="' + html(text) + '" width="600" /></a>',
  };
}
