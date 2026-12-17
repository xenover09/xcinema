import { useState } from 'react';
import type { Movie } from '../types';

interface PosterImageProps {
  movie: Movie;
  className?: string;
  /** Hero / above-the-fold images load eagerly; everything else is lazy. */
  eager?: boolean;
  showTitle?: boolean;
}

/**
 * Poster with a guaranteed-visible fallback: a parrot-green gradient tile
 * with the movie title sits behind the image, so a slow or broken poster
 * URL never leaves a blank or broken-image tile.
 */
export default function PosterImage({ movie, className = '', eager = false, showTitle = true }: PosterImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`poster-fallback overflow-hidden ${className}`}>
      {showTitle && (
        <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-base font-black uppercase leading-snug tracking-wide text-white/95 drop-shadow">
          {movie.title}
        </span>
      )}
      {!failed && movie.posterUrl && (
        <img
          // Tiles are ~176-192px wide: a 300px poster is plenty and much
          // lighter than the 500px version hero/details keep.
          src={eager ? movie.posterUrl : movie.posterUrl.replace('width=500', 'width=300')}
          alt={`${movie.title} poster`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
