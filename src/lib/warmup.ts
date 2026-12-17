/**
 * Playback warm-up: when a visitor hovers / focuses / touches a movie
 * tile, open the connection to that movie's video host early
 * (DNS + TLS handshake) so pressing Play starts sooner. No video data
 * is prefetched — only the connection is warmed, once per host.
 */
const warmed = new Set<string>();

export function warmUpVideoHost(watchUrl: string): void {
  try {
    const origin = new URL(watchUrl).origin;
    if (warmed.has(origin)) return;
    warmed.add(origin);
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  } catch {
    // Invalid URL: nothing to warm up.
  }
}
