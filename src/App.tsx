import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import type { Movie, View } from './types';
import {
  loadCatalog,
  loadMyList,
  resetCatalog,
  saveCatalog,
  saveMyList,
} from './lib/storage';
import { backendConfigured } from './lib/supabase';
import { fetchMovies, resetBackendCatalog, syncCatalog } from './lib/backend';
import { seedMovies } from './data/seedMovies';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MovieRow from './components/MovieRow';
import MovieCard from './components/MovieCard';
// Player/details modals load on first use, not in the initial bundle.
const PlayerModal = lazy(() => import('./components/PlayerModal'));
const DetailsModal = lazy(() => import('./components/DetailsModal'));
// Admin code is split into its own chunk: normal visitors never download it.
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const AdminGate = lazy(() => import('./components/AdminGate'));

const isAdminHash = () => window.location.hash === '#admin';

export default function App() {
  const [view, setView] = useState<View>(() => (isAdminHash() ? 'admin' : 'home'));
  // Backend mode: catalog comes from Supabase (same for every visitor).
  // Local mode: this browser's localStorage, exactly as before.
  // Backend mode renders the seed catalog immediately (it is the same 42
  // movies the server holds) and swaps in the server catalog when it
  // arrives, so first paint never waits on the network.
  const [movies, setMovies] = useState<Movie[]>(() =>
    backendConfigured ? seedMovies : loadCatalog(),
  );
  const [myList, setMyList] = useState<string[]>(() => loadMyList());
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState<string>('All');
  const [playing, setPlaying] = useState<Movie | null>(null);
  const [details, setDetails] = useState<Movie | null>(null);

  useEffect(() => {
    if (!backendConfigured) saveCatalog(movies);
  }, [movies]);

  // Load the shared catalog from the backend. If the backend cannot be
  // reached, fall back to the local catalog so the site never breaks.
  useEffect(() => {
    if (!backendConfigured) return;
    let cancelled = false;
    fetchMovies()
      .then((remote) => {
        if (!cancelled) setMovies(remote);
      })
      .catch(() => {
        if (!cancelled) setMovies(loadCatalog());
      });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => saveMyList(myList), [myList]);

  // The admin panel is hidden: it opens only via the #admin URL hash.
  useEffect(() => {
    const onHashChange = () => {
      if (isAdminHash()) {
        setView('admin');
        window.scrollTo({ top: 0 });
      } else {
        setView((prev) => (prev === 'admin' ? 'home' : prev));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const backToSite = () => {
    if (isAdminHash()) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setView('home');
    setSearch('');
    window.scrollTo({ top: 0 });
  };

  const toggleMyList = useCallback((movie: Movie) =>
    setMyList((prev) =>
      prev.includes(movie.id) ? prev.filter((id) => id !== movie.id) : [...prev, movie.id],
    ), []);

  const navigate = (next: View) => {
    if (next !== 'admin' && isAdminHash()) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setView(next);
    setSearch('');
    window.scrollTo({ top: 0 });
  };

  const play = useCallback((movie: Movie) => {
    setDetails(null);
    setPlaying(movie);
  }, []);

  // Featured movies are chosen by the owner in the admin panel. If several
  // are featured, the hero banner rotates through them every 8 seconds.
  const featuredList = useMemo(() => movies.filter((m) => m.featured), [movies]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  useEffect(() => {
    if (featuredList.length < 2 || view !== 'home' || search) return;
    const timer = setInterval(
      () => setFeaturedIndex((i) => (i + 1) % featuredList.length),
      8000,
    );
    return () => clearInterval(timer);
  }, [featuredList.length, view, search]);
  const featured =
    featuredList.length > 0
      ? featuredList[featuredIndex % featuredList.length]
      : movies[0];

  // Returns an error message when the catalog could not be saved (browser
  // storage full in local mode, server rejected the write in backend mode)
  // so the admin panel can warn; null means saved.
  const changeMovies = async (next: Movie[]): Promise<string | null> => {
    if (backendConfigured) {
      try {
        await syncCatalog(movies, next);
      } catch (err) {
        return `Could not save to the server: ${
          err instanceof Error ? err.message : 'unknown error'
        }. Check you are logged in as the admin and try again.`;
      }
      setMovies(next);
      return null;
    }
    if (!saveCatalog(next)) {
      return 'Browser storage is full, so this could not be saved. Remove some uploaded pictures or movies, then try again.';
    }
    setMovies(next);
    return null;
  };

  const resetMovies = async (): Promise<string | null> => {
    if (backendConfigured) {
      try {
        await resetBackendCatalog(seedMovies);
      } catch (err) {
        return `Could not reset on the server: ${
          err instanceof Error ? err.message : 'unknown error'
        }.`;
      }
      setMovies(seedMovies);
      return null;
    }
    setMovies(resetCatalog());
    return null;
  };
  const trending = useMemo(
    () => [...movies].sort((a, b) => b.rating - a.rating).slice(0, 12),
    [movies],
  );
  const genres = useMemo(() => {
    const counts = new Map<string, number>();
    movies.forEach((m) => m.genres.forEach((g) => counts.set(g, (counts.get(g) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g);
  }, [movies]);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)),
    );
  }, [movies, search]);

  const gridMovies =
    view === 'mylist'
      ? movies.filter((m) => myList.includes(m.id))
      : genre === 'All'
        ? movies
        : movies.filter((m) => m.genres.includes(genre));

  const genreRows = useMemo(
    () =>
      genres
        .map((g) => ({ genre: g, movies: movies.filter((m) => m.genres.includes(g)) }))
        .filter((row) => row.movies.length >= 3),
    [genres, movies],
  );

  const cardProps = useMemo(
    () => ({ onPlay: play, onMoreInfo: setDetails, onToggleMyList: toggleMyList }),
    [play, toggleMyList],
  );

  return (
    <div className="min-h-screen bg-[#07130b] text-white">
      <Navbar view={view} onNavigate={navigate} search={search} onSearch={setSearch} />

      {view === 'admin' ? (
        <Suspense fallback={<main className="px-4 pt-28 text-center text-neutral-400">Loading…</main>}>
        <AdminGate onBackToSite={backToSite}>
          {({ lock, changePassword }) => (
            <AdminPanel
              movies={movies}
              onChange={changeMovies}
              onReset={resetMovies}
              onBackToSite={backToSite}
              onLock={lock}
              onChangePassword={changePassword}
            />
          )}
        </AdminGate>
        </Suspense>
      ) : searchResults ? (
        <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-8">
          <h1 className="text-2xl font-bold">
            Results for “{search.trim()}”
            <span className="ml-3 text-base font-normal text-neutral-400">
              {searchResults.length} found
            </span>
          </h1>
          {searchResults.length === 0 ? (
            <p className="mt-8 text-neutral-400">
              No titles match. Try another search.
            </p>
          ) : (
            <div className="mt-6 flex flex-wrap gap-4">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} inMyList={myList.includes(movie.id)} {...cardProps} />
              ))}
            </div>
          )}
        </main>
      ) : view === 'home' ? (
        <main className="pb-16">
          {featured && (
            <Hero
              movie={featured}
              inMyList={myList.includes(featured.id)}
              onPlay={play}
              onMoreInfo={setDetails}
              onToggleMyList={toggleMyList}
            />
          )}
          <div className="relative z-10 -mt-16">
            <MovieRow title="Trending Now" movies={trending} myList={myList} {...cardProps} />
            {genreRows.map((row) => (
              <MovieRow
                key={row.genre}
                title={row.genre}
                movies={row.movies}
                myList={myList}
                {...cardProps}
              />
            ))}
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-8">
          <h1 className="text-3xl font-black">{view === 'mylist' ? 'My List' : 'Movies'}</h1>
          {view === 'movies' && (
            <div className="mt-5 flex flex-wrap gap-2">
              {['All', ...genres].map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    genre === g
                      ? 'brand-gradient font-black text-[#052e12]'
                      : 'border border-neutral-600 text-neutral-300 hover:border-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          )}
          {gridMovies.length === 0 ? (
            <p className="mt-8 text-neutral-400">
              {view === 'mylist'
                ? 'Your list is empty. Tap + on any movie to add it here.'
                : 'No movies in this genre yet.'}
            </p>
          ) : (
            <div className="mt-6 flex flex-wrap gap-4">
              {gridMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} inMyList={myList.includes(movie.id)} {...cardProps} />
              ))}
            </div>
          )}
        </main>
      )}

      <footer className="border-t border-neutral-900 px-4 py-8 text-center text-xs text-neutral-500 sm:px-8">
        Xcinema — your personal movie library. Seed catalog: public-domain and open-license
        classics from the Internet Archive.
      </footer>

      {details && (
        <Suspense fallback={null}>
        <DetailsModal
          movie={details}
          inMyList={myList.includes(details.id)}
          onClose={() => setDetails(null)}
          onPlay={play}
          onToggleMyList={toggleMyList}
        />
        </Suspense>
      )}
      {playing && (
        <Suspense fallback={null}>
          <PlayerModal movie={playing} onClose={() => setPlaying(null)} />
        </Suspense>
      )}
    </div>
  );
}
