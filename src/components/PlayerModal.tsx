
import { useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import type { Movie } from '../types';
import { toPlayerSource } from '../lib/player';

interface PlayerModalProps {
  movie: Movie;
  onClose: () => void;
}

export default function PlayerModal({ movie, onClose }: PlayerModalProps) {
  const source = toPlayerSource(movie.watchUrl);
  console.log('[MovieFlix Player Source]', source);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || source.kind === 'iframe') return;

    let hls: Hls | null = null;
    let cancelled = false;

    setLoading(true);
    setError('');

    const handleError = (message: string) => {
      if (cancelled) return;
      setLoading(false);
      setError(message);
    };

    if (source.kind === 'hls') {
      // hls.js is ~500 kB: load it only when an .m3u8 stream actually
      // plays, never in the initial page bundle.
      import('hls.js').then(({ default: Hls }) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          debug: false,
          // Fast start for VOD: begin at a level the connection can
          // sustain immediately, keep a modest buffer so playback
          // starts sooner instead of filling a large one first.
          startLevel: -1,
          abrEwmaDefaultEstimate: 1_000_000,
          maxBufferLength: 30,
          backBufferLength: 30,
          lowLatencyMode: false,
          fragLoadingMaxRetry: 4,
          manifestLoadingMaxRetry: 2,
        });

        hls.on(Hls.Events.MEDIA_ATTACHED, () => {
          if (!cancelled) hls?.loadSource(source.src);
        });

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (cancelled) return;

          setLoading(false);

          video.play().catch((err) => {
            console.warn('[MovieFlix] Autoplay blocked:', err);
          });
        });

        hls.on(Hls.Events.ERROR, (_event, data) => {
          console.error('[MovieFlix HLS Error]', {
            type: data.type,
            details: data.details,
            fatal: data.fatal,
            response: data.response,
            url: data.url,
          });

          if (!data.fatal || cancelled) return;

          handleError(
            `HLS Error: ${data.details} (${data.type}). Check Console for details.`
          );

          hls?.destroy();
          hls = null;
        });

          hls.attachMedia(video);
        } else if (
        video.canPlayType('application/vnd.apple.mpegurl') ||
        video.canPlayType('application/x-mpegURL')
      ) {
          video.src = source.src;
          video.load();
        } else {
          handleError('This browser does not support HLS playback.');
        }
      }).catch(() => {
        if (cancelled) return;
        if (
          video.canPlayType('application/vnd.apple.mpegurl') ||
          video.canPlayType('application/x-mpegURL')
        ) {
          video.src = source.src;
          video.load();
        } else {
          handleError('This browser does not support HLS playback.');
        }
      });
    } else {
      video.src = source.src;
      video.load();
    }

    const onCanPlay = () => {
      if (!cancelled) setLoading(false);
    };

    const onVideoError = () => {
      console.error('[MovieFlix Video Error]', {
        code: video.error?.code,
        message: video.error?.message,
        source: source.src,
      });

      handleError(
        `Video playback failed. Media error code: ${video.error?.code ?? 'unknown'}`
      );
    };

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('error', onVideoError);

    return () => {
      cancelled = true;

      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('error', onVideoError);

      hls?.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [source.kind, source.src]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 sm:p-8">
      <div className="w-full max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="truncate text-lg font-bold sm:text-xl">
            {movie.title}{' '}
            <span className="font-normal text-neutral-400">
              ({movie.year})
            </span>
          </h2>

          <button
            onClick={onClose}
            aria-label="Close player"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-lg transition hover:bg-neutral-700"
          >
            ✕
          </button>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-2xl ring-1 ring-parrot-500/30">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black">
              {(movie.backdropUrl || movie.posterUrl) && (
                <img
                  src={movie.backdropUrl || movie.posterUrl}
                  alt=""
                  aria-hidden
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-40"
                />
              )}
              <span className="relative h-10 w-10 animate-spin rounded-full border-4 border-neutral-700 border-t-parrot-500" />
              <p className="relative text-sm text-neutral-200">
                Loading {movie.title}...
              </p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 p-6 text-center text-sm text-red-400">
              <p>{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="rounded bg-neutral-800 px-4 py-2 text-white hover:bg-neutral-700"
              >
                Reload Page
              </button>
            </div>
          )}

          {source.kind === 'iframe' ? (
            <iframe
              src={source.src}
              title={movie.title}
              onLoad={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                setError('External player could not be loaded.');
              }}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <video
              ref={videoRef}
              controls
              autoPlay
              playsInline
              preload="auto"
              poster={movie.backdropUrl || movie.posterUrl || undefined}
              className="h-full w-full"
            />
          )}
        </div>
      </div>
    </div>
  );
}
