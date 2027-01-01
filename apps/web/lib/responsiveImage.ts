// Unsplash resizes on its CDN via the `w` query param (and `auto=format` serves AVIF/WebP).
// Build a srcset so each device downloads only the width it needs. Other URLs pass through.
export function responsiveSrc(url: string, widths: number[] = [400, 640, 960]) {
  if (!url.includes('images.unsplash.com')) return { src: url };
  const withWidth = (w: number) => {
    const u = new URL(url);
    u.searchParams.set('w', String(w));
    u.searchParams.set('auto', 'format');
    u.searchParams.set('q', '70');
    return u.toString();
  };
  return {
    src: withWidth(widths[Math.min(1, widths.length - 1)]),
    srcSet: widths.map((w) => `${withWidth(w)} ${w}w`).join(', '),
  };
}
