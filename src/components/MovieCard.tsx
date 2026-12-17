import { memo } from 'react';
import type { Movie } from '../types';
import PosterImage from './PosterImage';
import { warmUpVideoHost } from '../lib/warmup';

interface MovieCardProps {
  movie: Movie;
  inMyList: boolean;
  onPlay: (movie: Movie) => void;
  onMoreInfo: (movie: Movie) => void;
  onToggleMyList: (movie: Movie) => void;
}

function MovieCard({
  movie,
  inMyList,
  onPlay,
  onMoreInfo,
  onToggleMyList,
}: MovieCardProps) {
  return (
    <article
      onMouseEnter={() => warmUpVideoHost(movie.watchUrl)}
      onFocus={() => warmUpVideoHost(movie.watchUrl)}
      onTouchStart={() => warmUpVideoHost(movie.watchUrl)}
      className="group relative w-44 shrink-0 overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-white/5 transition duration-300 hover:z-10 hover:scale-[1.04] hover:shadow-2xl hover:shadow-black hover:ring-parrot-500/60 sm:w-48"
    >
      <button onClick={() => onMoreInfo(movie)} className="relative block w-full text-left">
        {/* Compact 3:4 poster tile: real poster art, not too tall. */}
        <PosterImage movie={movie} className="relative aspect-[3/4] w-full" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-3 pb-2 pt-8">
          <span className="block truncate text-sm font-bold text-white drop-shadow">
            {movie.title}
          </span>
        </span>
        <span className="brand-gradient pointer-events-none absolute left-2 top-2 rounded px-1.5 py-0.5 text-[11px] font-black text-[#052e12] opacity-0 transition group-hover:opacity-100">
          ▶ Play
        </span>
      </button>
      <div className="px-3 py-2.5">
        <p className="flex items-center gap-2 text-xs text-neutral-400">
          <span className="font-bold text-parrot-400">{movie.rating.toFixed(1)}</span>
          <span>{movie.year}</span>
          <span>{movie.duration}</span>
          <span className="truncate text-neutral-500">{movie.genres.join(' · ')}</span>
        </p>
        <div className="mt-2.5 flex gap-2">
          <button
            onClick={() => onPlay(movie)}
            className="brand-gradient flex-1 rounded px-3 py-1.5 text-xs font-black text-[#052e12] transition"
          >
            ▶ Play
          </button>
          <button
            onClick={() => onToggleMyList(movie)}
            title={inMyList ? 'Remove from My List' : 'Add to My List'}
            className="rounded border border-neutral-600 px-2.5 py-1.5 text-xs font-semibold transition hover:border-parrot-400 hover:text-parrot-300"
          >
            {inMyList ? '✓' : '+'}
          </button>
        </div>
      </div>
    </article>
  );
}

// Memoized: featured-banner rotation re-renders App every 8s and
// must not re-render every tile/row.
export default memo(MovieCard);
