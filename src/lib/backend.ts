import type { Movie } from '../types';
import { getSupabase } from './supabase';

/**
 * Supabase data layer. Only used when the backend is configured
 * (see supabase.ts); otherwise the app keeps using localStorage exactly
 * as before. The UI never talks to Supabase directly — App/AdminPanel keep
 * working with plain Movie[] and this module translates to/from rows.
 */

export interface MovieRow {
  id: string;
  title: string;
  year: number;
  genres: string[];
  rating: number;
  duration: string;
  description: string;
  poster_url: string;
  backdrop_url: string;
  watch_url: string;
  featured: boolean;
  created_at?: string;
}

export function rowToMovie(row: MovieRow): Movie {
  return {
    id: row.id,
    title: row.title,
    year: row.year,
    genres: row.genres ?? [],
    // Postgres numeric can arrive as a string depending on the client.
    rating: Number(row.rating),
    duration: row.duration ?? '',
    description: row.description ?? '',
    posterUrl: row.poster_url ?? '',
    backdropUrl: row.backdrop_url ?? '',
    watchUrl: row.watch_url,
    featured: Boolean(row.featured),
  };
}

export function movieToRow(movie: Movie): MovieRow {
  return {
    id: movie.id,
    title: movie.title,
    year: movie.year,
    genres: movie.genres,
    rating: movie.rating,
    duration: movie.duration,
    description: movie.description,
    poster_url: movie.posterUrl,
    backdrop_url: movie.backdropUrl ?? '',
    watch_url: movie.watchUrl,
    featured: Boolean(movie.featured),
  };
}



/** Whole catalog, oldest first so rows keep a stable order. */
export async function fetchMovies(): Promise<Movie[]> {
  const client = await getSupabase();
  const { data, error } = await client
    .from('movies')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as MovieRow[]).map(rowToMovie);
}

/**
 * Persist an admin change. AdminPanel always hands over the full next
 * catalog (same as localStorage mode), so diff it against the previous
 * catalog and only upsert what changed / delete what was removed.
 */
export async function syncCatalog(previous: Movie[], next: Movie[]): Promise<void> {
  const client = await getSupabase();
  const prevById = new Map(previous.map((m) => [m.id, m]));
  const nextIds = new Set(next.map((m) => m.id));

  const changed = next.filter((movie) => {
    const before = prevById.get(movie.id);
    return !before || JSON.stringify(movieToRow(before)) !== JSON.stringify(movieToRow(movie));
  });
  const removedIds = previous.filter((m) => !nextIds.has(m.id)).map((m) => m.id);

  if (changed.length > 0) {
    const { error } = await client.from('movies').upsert(changed.map(movieToRow));
    if (error) throw new Error(error.message);
  }
  if (removedIds.length > 0) {
    const { error } = await client.from('movies').delete().in('id', removedIds);
    if (error) throw new Error(error.message);
  }
}

/** Reset the backend catalog to the given seed movies. */
export async function resetBackendCatalog(seed: Movie[]): Promise<void> {
  const client = await getSupabase();
  const { error: deleteError } = await client.from('movies').delete().neq('id', '');
  if (deleteError) throw new Error(deleteError.message);
  const { error } = await client.from('movies').insert(seed.map(movieToRow));
  if (error) throw new Error(error.message);
}

/**
 * Upload a compressed picture (JPEG data URL from imageUpload.ts) to the
 * public `posters` storage bucket and return its public URL, which is what
 * gets saved in poster_url / backdrop_url.
 */
export async function uploadImageDataUrl(dataUrl: string, kind: 'poster' | 'backdrop'): Promise<string> {
  const client = await getSupabase();
  const base64 = dataUrl.split(',')[1] ?? '';
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const path = `${kind}s/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.jpg`;
  const { error } = await client.storage
    .from('posters')
    .upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
  if (error) throw new Error(error.message);
  return client.storage.from('posters').getPublicUrl(path).data.publicUrl;
}
