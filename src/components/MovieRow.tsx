import { memo, useRef } from 'react';
import type { Movie } from '../types';
import MovieCard from './MovieCard';

interface MovieRowProps {
  title: string;
  movies: Movie[];
  myList: string[];
  onPlay: (movie: Movie) => void;
  onMoreInfo: (movie: Movie) => void;
  onToggleMyList: (movie: Movie) => void;
}

function MovieRow({
  title,
  movies,
  myList,
  onPlay,
  onMoreInfo,
  onToggleMyList,
}: MovieRowProps) {
  const scroller = useRef<HTMLDivElement>(null);
  if (movies.length === 0) return null;

  const scrollBy = (direction: number) => {
    scroller.current?.scrollBy({ left: direction * 800, behavior: 'smooth' });
  };

  return (
    <section className="relative mx-auto max-w-[1600px] px-4 py-4 sm:px-8">
      <h2 className="mb-3 text-lg font-bold sm:text-xl">{title}</h2>
      <div className="group/row relative">
        <button
          onClick={() => scrollBy(-1)}
          aria-label={`Scroll ${title} left`}
          className="absolute -left-2 top-1/2 z-20 hidden h-16 w-9 -translate-y-1/2 items-center justify-center rounded bg-black/70 text-2xl opacity-0 transition hover:bg-black/90 group-hover/row:opacity-100 md:flex"
        >
          ‹
        </button>
        <div
          ref={scroller}
          className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth pb-2"
        >
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              inMyList={myList.includes(movie.id)}
              onPlay={onPlay}
              onMoreInfo={onMoreInfo}
              onToggleMyList={onToggleMyList}
            />
          ))}
        </div>
        <button
          onClick={() => scrollBy(1)}
          aria-label={`Scroll ${title} right`}
          className="absolute -right-2 top-1/2 z-20 hidden h-16 w-9 -translate-y-1/2 items-center justify-center rounded bg-black/70 text-2xl opacity-0 transition hover:bg-black/90 group-hover/row:opacity-100 md:flex"
        >
          ›
        </button>
      </div>
    </section>
  );
}

// Memoized: featured-banner rotation re-renders App every 8s and
// must not re-render every tile/row.
export default memo(MovieRow);
