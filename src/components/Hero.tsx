import type { Movie } from '../types';
import PosterImage from './PosterImage';
import { warmUpVideoHost } from '../lib/warmup';

interface HeroProps {
  movie: Movie;
  inMyList: boolean;
  onPlay: (movie: Movie) => void;
  onMoreInfo: (movie: Movie) => void;
  onToggleMyList: (movie: Movie) => void;
}

export default function Hero({ movie, inMyList, onPlay, onMoreInfo, onToggleMyList }: HeroProps) {
  return (
    <section className="hero-bg relative w-full overflow-hidden">
      {/* Background thumbnail (backdrop): the featured movie's own backdrop
          image, separate from its poster, under dark + parrot-green
          overlays so text stays readable. Portrait art crops from the top
          instead of stretching. No backdrop = gradient glow only. */}
      {movie.backdropUrl && (
        <>
          <img
            key={movie.id}
            src={movie.backdropUrl}
            alt=""
            aria-hidden
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-45"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07130b] via-[#07130b]/75 to-[#07130b]/25" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07130b] via-transparent to-[#07130b]/60" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-parrot-600/10 mix-blend-overlay" />
        </>
      )}
      {/* Layered parrot-green glows on near-black. */}
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-parrot-500/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute right-[12%] top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-[#c1ff3d]/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute bottom-[-10rem] left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-[0.16]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0a0a0a] to-transparent" />

      <div className="relative z-10 mx-auto grid min-h-[620px] max-w-[1600px] items-center gap-10 px-4 pb-20 pt-28 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:pb-24 lg:pt-32">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-black uppercase tracking-[0.35em] brand-text">Featured</p>
          <h1 className="max-w-3xl text-5xl font-black leading-[0.95] tracking-tight text-white drop-shadow-2xl sm:text-7xl">
            {movie.title}
          </h1>
          <p className="mt-5 flex flex-wrap items-center gap-3 text-sm font-medium text-neutral-200 sm:text-base">
            <span className="rounded-full bg-parrot-500/15 px-3 py-1 font-black text-parrot-300 ring-1 ring-parrot-400/30">
              {movie.rating.toFixed(1)} Rating
            </span>
            <span>{movie.year}</span>
            <span aria-hidden className="text-parrot-400">•</span>
            <span>{movie.duration}</span>
            <span aria-hidden className="text-parrot-400">•</span>
            <span>{movie.genres.join(' · ')}</span>
          </p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-200 sm:text-lg">
            {movie.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onMouseEnter={() => warmUpVideoHost(movie.watchUrl)}
              onFocus={() => warmUpVideoHost(movie.watchUrl)}
              onTouchStart={() => warmUpVideoHost(movie.watchUrl)}
              onClick={() => onPlay(movie)}
              className="brand-gradient flex items-center gap-2 rounded-md px-8 py-3 text-base font-black text-[#052e12] shadow-xl shadow-parrot-600/30 transition hover:scale-[1.02]"
            >
              <span aria-hidden>▶</span> Play
            </button>
            <button
              onClick={() => onMoreInfo(movie)}
              className="flex items-center gap-2 rounded-md bg-white/15 px-8 py-3 text-base font-bold text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/25"
            >
              <span aria-hidden>ⓘ</span> More Info
            </button>
            <button
              onClick={() => onToggleMyList(movie)}
              className="flex items-center gap-2 rounded-md border border-neutral-400/70 bg-black/25 px-6 py-3 text-base font-semibold text-white backdrop-blur transition hover:border-parrot-300 hover:text-parrot-200"
            >
              {inMyList ? '✓ In My List' : '+ My List'}
            </button>
          </div>
        </div>

        {/* Featured poster at its natural portrait shape — never stretched. */}
        <div className="relative mx-auto hidden w-full max-w-[320px] sm:block lg:max-w-[340px]">
          <div aria-hidden className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-[#c1ff3d]/35 via-parrot-500/20 to-emerald-700/10 blur-2xl" />
          <button
            onMouseEnter={() => warmUpVideoHost(movie.watchUrl)}
            onFocus={() => warmUpVideoHost(movie.watchUrl)}
            onTouchStart={() => warmUpVideoHost(movie.watchUrl)}
            onClick={() => onPlay(movie)}
            aria-label={`Play ${movie.title}`}
            className="group relative block w-full overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl shadow-black/70 ring-1 ring-white/20 transition duration-300 hover:-translate-y-1 hover:ring-parrot-400/70"
          >
            <PosterImage movie={movie} eager className="relative aspect-[2/3] w-full" />
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/95 via-black/55 to-transparent px-5 pb-5 pt-16 text-left">
              <span>
                <span className="block text-xs font-black uppercase tracking-[0.25em] text-parrot-300">Now showing</span>
                <span className="mt-1 block text-xl font-black leading-tight text-white">{movie.title}</span>
              </span>
              <span className="brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-black text-[#052e12] shadow-lg shadow-parrot-600/40 transition group-hover:scale-110">
                ▶
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
