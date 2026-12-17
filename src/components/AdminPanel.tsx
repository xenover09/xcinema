import { useMemo, useRef, useState } from 'react';
import type { Movie } from '../types';
import { isValidHttpUrl } from '../lib/player';
import { newMovieId } from '../lib/storage';
import { compressImageFile, dataUrlSizeKb } from '../lib/imageUpload';
import { backendConfigured } from '../lib/supabase';
import { uploadImageDataUrl } from '../lib/backend';

interface AdminPanelProps {
  movies: Movie[];
  /** Returns an error message when saving failed, null when saved. */
  onChange: (movies: Movie[]) => Promise<string | null>;
  onReset: () => Promise<string | null>;
  onBackToSite: () => void;
  onLock: () => void;
  onChangePassword: (current: string, next: string) => Promise<string | null>;
}

interface FormState {
  title: string;
  year: string;
  genres: string;
  rating: string;
  duration: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  watchUrl: string;
  featured: boolean;
}

const emptyForm: FormState = {
  title: '',
  year: String(new Date().getFullYear()),
  genres: '',
  rating: '7.0',
  duration: '',
  description: '',
  posterUrl: '',
  backdropUrl: '',
  watchUrl: '',
  featured: false,
};

const inputClass =
  'w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:border-parrot-500';
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-400';

function isUsableImageValue(value: string): boolean {
  const v = value.trim();
  return v === '' || v.startsWith('data:image/') || isValidHttpUrl(v);
}

/**
 * Picture upload field: pick a picture from the device (primary option),
 * preview it, replace or remove it. The picture is compressed in the
 * browser and stored with the catalog. A link field is kept as a small
 * secondary option.
 */
function ImageUploadField({
  id,
  label,
  hint,
  value,
  maxWidth,
  previewClass,
  onChange,
  onError,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  maxWidth: number;
  previewClass: string;
  onChange: (value: string) => void;
  onError: (message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const isUpload = value.startsWith('data:');

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file, { maxWidth });
      onChange(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not use that picture.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex items-start gap-4">
        <div
          className={`poster-fallback relative shrink-0 overflow-hidden rounded-lg ring-1 ring-white/15 ${previewClass}`}
        >
          {value ? (
            <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-[11px] font-bold uppercase tracking-wide text-white/90">
              No picture
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input
            ref={fileRef}
            id={id}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="brand-gradient rounded px-4 py-2 text-sm font-black text-[#052e12] transition disabled:opacity-60"
            >
              {busy ? 'Processing…' : value ? '⬆ Replace picture' : '⬆ Upload picture'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
              >
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            {hint}
            {isUpload
              ? backendConfigured
                ? ` Picture will upload to the server when you save (~${dataUrlSizeKb(value)} KB).`
                : ` Uploaded picture stored in this browser (~${dataUrlSizeKb(value)} KB).`
              : ''}
          </p>
          <details className="mt-2">
            <summary className="cursor-pointer text-xs font-semibold text-neutral-400 hover:text-white">
              Or paste an image link instead
            </summary>
            <input
              aria-label={`${label} link`}
              className={`${inputClass} mt-2`}
              value={isUpload ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://example.com/picture.jpg"
            />
          </details>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel({
  movies,
  onChange,
  onReset,
  onBackToSite,
  onLock,
  onChangePassword,
}: AdminPanelProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [featuredPick, setFeaturedPick] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const applyChange = async (next: Movie[], successMessage: string): Promise<boolean> => {
    const problem = await onChange(next);
    if (problem) {
      setNotice(null);
      setError(problem);
      return false;
    }
    setError(null);
    setNotice(successMessage);
    return true;
  };

  const submitPasswordChange = async () => {
    setError(null);
    setNotice(null);
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    const problem = await onChangePassword(currentPassword, newPassword);
    if (problem) {
      setError(problem);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);
    setNotice('Admin password changed.');
  };

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    movies.forEach((m) => m.genres.forEach((g) => counts.set(g, (counts.get(g) ?? 0) + 1)));
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([genre, count]) => ({ genre, count }));
  }, [movies]);

  const featuredMovies = useMemo(() => movies.filter((m) => m.featured), [movies]);
  const nonFeatured = useMemo(() => movies.filter((m) => !m.featured), [movies]);

  const categoryMovies = useMemo(() => {
    const inCategory =
      category === 'All' ? movies : movies.filter((m) => m.genres.includes(category));
    const q = filter.trim().toLowerCase();
    return q ? inCategory.filter((m) => m.title.toLowerCase().includes(q)) : inCategory;
  }, [movies, category, filter]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const scrollToForm = () =>
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const startEdit = (movie: Movie) => {
    setEditingId(movie.id);
    setError(null);
    setNotice(null);
    setForm({
      title: movie.title,
      year: String(movie.year),
      genres: movie.genres.join(', '),
      rating: String(movie.rating),
      duration: movie.duration,
      description: movie.description,
      posterUrl: movie.posterUrl,
      backdropUrl: movie.backdropUrl ?? '',
      watchUrl: movie.watchUrl,
      featured: Boolean(movie.featured),
    });
    scrollToForm();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  };

  /** Open the add form with this category's genre already filled in. */
  const addToCategory = (genre: string) => {
    setEditingId(null);
    setError(null);
    setNotice(null);
    setForm({ ...emptyForm, genres: genre === 'All' ? '' : genre });
    scrollToForm();
  };

  const toggleFeatured = (movie: Movie, featured: boolean) => {
    void applyChange(
      movies.map((m) => (m.id === movie.id ? { ...m, featured } : m)),
      featured
        ? `"${movie.title}" is now featured on the home banner.`
        : `"${movie.title}" removed from featured.`,
    );
  };

  const makeFeaturedFromPick = () => {
    const movie = movies.find((m) => m.id === featuredPick);
    if (!movie) {
      setError('Choose a movie first, then press "Make featured".');
      return;
    }
    setFeaturedPick('');
    toggleFeatured(movie, true);
  };

  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const watchUrl = form.watchUrl.trim();
    const year = Number(form.year);
    const rating = Number(form.rating);

    if (!title) return setError('Title is required.');
    if (!watchUrl || !isValidHttpUrl(watchUrl))
      return setError('Watch / backlink URL must be a valid http(s) link.');
    if (!isUsableImageValue(form.posterUrl))
      return setError('Poster must be an uploaded picture or a valid http(s) image link.');
    if (!isUsableImageValue(form.backdropUrl))
      return setError('Background thumbnail must be an uploaded picture or a valid http(s) image link.');
    if (!Number.isInteger(year) || year < 1888 || year > 2100)
      return setError('Year must be between 1888 and 2100.');
    if (Number.isNaN(rating) || rating < 0 || rating > 10)
      return setError('Rating must be a number between 0 and 10.');

    // Backend mode: uploaded pictures go to Supabase Storage and the saved
    // value is their public URL. Local mode keeps the data URL, as before.
    let posterUrl = form.posterUrl.trim();
    let backdropUrl = form.backdropUrl.trim();
    setSaving(true);
    try {
      if (backendConfigured && posterUrl.startsWith('data:')) {
        posterUrl = await uploadImageDataUrl(posterUrl, 'poster');
      }
      if (backendConfigured && backdropUrl.startsWith('data:')) {
        backdropUrl = await uploadImageDataUrl(backdropUrl, 'backdrop');
      }
    } catch (err) {
      setSaving(false);
      setError(
        `Picture upload failed: ${err instanceof Error ? err.message : 'unknown error'}. ` +
          'Check you are logged in as the admin and try again.',
      );
      return;
    }

    const movie: Movie = {
      id: editingId ?? newMovieId(),
      title,
      year,
      genres: form.genres.split(',').map((g) => g.trim()).filter(Boolean),
      rating,
      duration: form.duration.trim() || '—',
      description: form.description.trim(),
      posterUrl,
      backdropUrl,
      watchUrl,
      featured: form.featured,
    };

    const next = editingId
      ? movies.map((m) => (m.id === editingId ? movie : m))
      : [movie, ...movies];
    const saved = await applyChange(
      next,
      editingId
        ? `"${title}" updated. It is live on the front end now.`
        : `"${title}" added. It is live on the front end now.`,
    );
    setSaving(false);
    if (saved) {
      setEditingId(null);
      setForm(emptyForm);
    }
  };

  const remove = async (movie: Movie) => {
    if (!window.confirm(`Delete "${movie.title}" from the catalog?`)) return;
    if (await applyChange(movies.filter((m) => m.id !== movie.id), `"${movie.title}" deleted.`)) {
      if (editingId === movie.id) cancelEdit();
    }
  };

  const reset = async () => {
    if (!window.confirm('Reset the catalog to the original seed movies? Your changes will be lost.'))
      return;
    const problem = await onReset();
    if (problem) {
      setNotice(null);
      setError(problem);
      return;
    }
    cancelEdit();
    setError(null);
    setNotice('Catalog reset to the seed movies.');
  };

  const movieRow = (movie: Movie) => (
    <li key={movie.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
      {movie.posterUrl ? (
        <img src={movie.posterUrl} alt="" className="h-16 w-11 rounded object-cover" loading="lazy" />
      ) : (
        <span className="poster-fallback flex h-16 w-11 items-center justify-center rounded px-1 text-center text-[9px] font-black uppercase leading-tight text-white">
          {movie.title}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">
          {movie.title}{' '}
          <span className="font-normal text-neutral-400">
            ({movie.year}){movie.featured ? ' · ★ Featured' : ''}
          </span>
        </p>
        <p className="truncate text-xs text-neutral-500">{movie.watchUrl}</p>
        <p className="text-xs text-neutral-500">
          {movie.genres.join(' · ') || 'No category'} · {movie.rating.toFixed(1)} · {movie.duration}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => toggleFeatured(movie, !movie.featured)}
          className={`rounded border px-4 py-1.5 text-sm font-semibold transition ${
            movie.featured
              ? 'border-parrot-500 text-parrot-300 hover:bg-parrot-500/10'
              : 'border-neutral-600 hover:border-parrot-400 hover:text-parrot-200'
          }`}
        >
          {movie.featured ? '★ Featured' : '☆ Make featured'}
        </button>
        <button onClick={() => startEdit(movie)}
          className="rounded border border-neutral-600 px-4 py-1.5 text-sm font-semibold transition hover:border-white">
          Edit
        </button>
        <button onClick={() => remove(movie)}
          className="rounded border border-red-800 px-4 py-1.5 text-sm font-semibold text-red-400 transition hover:bg-red-950">
          Delete
        </button>
      </div>
    </li>
  );

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-8">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-black">
          Admin <span className="brand-text">Panel</span>
        </h1>
        <span className="text-sm text-neutral-400">{movies.length} movies in catalog</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            onClick={onBackToSite}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Back to site
          </button>
          <button
            onClick={() => setShowPasswordForm((v) => !v)}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Change password
          </button>
          <button
            onClick={onLock}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Lock
          </button>
          <button
            onClick={reset}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Reset catalog to seed
          </button>
        </div>
      </div>

      {showPasswordForm && (
        <div className="mt-6 grid gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="mf-current-password">Current password</label>
            <input
              id="mf-current-password"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="mf-new-password">New password</label>
            <input
              id="mf-new-password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="mf-confirm-password">Confirm new password</label>
            <input
              id="mf-confirm-password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="flex gap-2 sm:col-span-3">
            <button
              type="button"
              onClick={submitPasswordChange}
              className="brand-gradient rounded px-4 py-2 text-sm font-black text-[#052e12] transition"
            >
              Save new password
            </button>
            <button
              type="button"
              onClick={() => setShowPasswordForm(false)}
              className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <p className="mt-2 max-w-3xl text-sm text-neutral-400">
        Upload a poster picture and a background thumbnail for each movie, and paste its
        watch / backlink URL — YouTube, Vimeo, a direct .mp4/.webm file, or any embeddable
        watch page. Pressing Play on the front end opens that link in the in-site player.
        {backendConfigured
          ? 'Changes save to the server and appear for every visitor immediately.'
          : 'Changes save in this browser (localStorage) and appear immediately.'}
      </p>

      {error && (
        <p className="mt-4 rounded border border-red-800 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-4 rounded border border-green-800 bg-green-950/60 px-4 py-3 text-sm text-green-200">
          {notice}
        </p>
      )}

      {/* ---- Featured movies: separate panel, owner's own choice ---- */}
      <section className="mt-8 rounded-xl border border-parrot-600/50 bg-neutral-950 p-5">
        <h2 className="text-xl font-black">
          ★ Featured <span className="brand-text">Movies</span>
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          These movies appear in the big banner on the home page. If more than one is
          featured, the banner rotates through them every 8 seconds. Choose them yourself
          here — nothing is featured unless you pick it.
        </p>

        {featuredMovies.length === 0 ? (
          <p className="mt-4 rounded border border-neutral-800 px-4 py-3 text-sm text-neutral-400">
            No featured movie yet. Pick one below and press “Make featured”.
          </p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-3">
            {featuredMovies.map((movie) => (
              <li
                key={movie.id}
                className="flex items-center gap-3 rounded-lg border border-parrot-600/40 bg-neutral-900 py-2 pl-2 pr-3"
              >
                {movie.posterUrl ? (
                  <img src={movie.posterUrl} alt="" className="h-14 w-10 rounded object-cover" loading="lazy" />
                ) : (
                  <span className="poster-fallback flex h-14 w-10 items-center justify-center rounded px-1 text-center text-[8px] font-black uppercase leading-tight text-white">
                    {movie.title}
                  </span>
                )}
                <span className="max-w-[180px]">
                  <span className="block truncate text-sm font-bold">{movie.title}</span>
                  <span className="block text-xs text-neutral-500">
                    {movie.year} · {movie.genres.join(' · ')}
                  </span>
                </span>
                <button
                  onClick={() => startEdit(movie)}
                  className="rounded border border-neutral-600 px-3 py-1.5 text-xs font-semibold transition hover:border-white"
                >
                  Edit
                </button>
                <button
                  onClick={() => toggleFeatured(movie, false)}
                  className="rounded border border-red-800 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-950"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1 sm:max-w-md">
            <label className={labelClass} htmlFor="mf-featured-pick">Add a featured movie</label>
            <select
              id="mf-featured-pick"
              className={inputClass}
              value={featuredPick}
              onChange={(e) => setFeaturedPick(e.target.value)}
            >
              <option value="">Choose a movie…</option>
              {nonFeatured.map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.title} ({movie.year})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={makeFeaturedFromPick}
            className="brand-gradient rounded px-5 py-2 text-sm font-black text-[#052e12] transition"
          >
            ★ Make featured
          </button>
        </div>
      </section>

      {/* ---- Add / edit form with picture uploads ---- */}
      <form
        ref={formRef}
        onSubmit={submit}
        className="mt-8 grid scroll-mt-24 gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <h2 className="text-lg font-bold sm:col-span-2 lg:col-span-3">
          {editingId ? 'Edit movie' : 'Add a movie'}
        </h2>
        <div>
          <label className={labelClass} htmlFor="mf-title">Title *</label>
          <input id="mf-title" className={inputClass} value={form.title}
            onChange={(e) => set('title', e.target.value)} placeholder="Movie title" />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-year">Year</label>
          <input id="mf-year" className={inputClass} type="number" value={form.year}
            onChange={(e) => set('year', e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-genres">Categories / genres (comma separated)</label>
          <input id="mf-genres" className={inputClass} value={form.genres}
            onChange={(e) => set('genres', e.target.value)} placeholder="Horror, Thriller" />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-rating">Rating (0–10)</label>
          <input id="mf-rating" className={inputClass} type="number" step="0.1" min="0" max="10"
            value={form.rating} onChange={(e) => set('rating', e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-duration">Duration</label>
          <input id="mf-duration" className={inputClass} value={form.duration}
            onChange={(e) => set('duration', e.target.value)} placeholder="1h 32m" />
        </div>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input type="checkbox" checked={form.featured}
            onChange={(e) => set('featured', e.target.checked)}
            className="h-4 w-4 accent-[#16b84b]" />
          ★ Featured (home banner)
        </label>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelClass} htmlFor="mf-watch">Watch / backlink URL *</label>
          <input id="mf-watch" className={inputClass} value={form.watchUrl}
            onChange={(e) => set('watchUrl', e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…  or  https://example.com/movie.mp4" />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <ImageUploadField
            id="mf-poster-upload"
            label="Poster picture (upload)"
            hint="Shown on the movie tile and the featured card. Portrait picture works best."
            value={form.posterUrl}
            maxWidth={600}
            previewClass="aspect-[3/4] w-24"
            onChange={(v) => set('posterUrl', v)}
            onError={setError}
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <ImageUploadField
            id="mf-backdrop-upload"
            label="Background thumbnail (upload)"
            hint="Wide picture shown behind the featured banner and details popup, like Netflix. Separate from the poster."
            value={form.backdropUrl}
            maxWidth={1280}
            previewClass="aspect-video w-40"
            onChange={(v) => set('backdropUrl', v)}
            onError={setError}
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelClass} htmlFor="mf-desc">Description</label>
          <textarea id="mf-desc" className={inputClass} rows={3} value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Short description shown on the banner and details popup" />
        </div>
        <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
          <button type="submit" disabled={saving}
            className="brand-gradient rounded px-6 py-2.5 font-black text-[#052e12] transition disabled:opacity-60">
            {editingId ? 'Save changes' : 'Add movie'}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit}
              className="rounded border border-neutral-600 px-6 py-2.5 font-semibold transition hover:border-white">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* ---- One panel per category ---- */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-xl font-bold">Categories</h2>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by title…"
            className="w-56 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm outline-none focus:border-parrot-500"
          />
        </div>
        <p className="mt-1 text-sm text-neutral-400">
          Every category has its own panel. A movie with two categories appears in both
          panels — editing it anywhere edits the same movie.
        </p>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Movie categories">
          {[{ genre: 'All', count: movies.length }, ...categories].map(({ genre, count }) => (
            <button
              key={genre}
              role="tab"
              aria-selected={category === genre}
              onClick={() => setCategory(genre)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                category === genre
                  ? 'brand-gradient font-black text-[#052e12]'
                  : 'border border-neutral-600 text-neutral-300 hover:border-parrot-400 hover:text-white'
              }`}
            >
              {genre === 'All' ? 'All Movies' : genre}
              <span className="ml-2 text-xs opacity-75">{count}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950">
          <div className="flex flex-wrap items-center gap-3 border-b border-neutral-800 px-4 py-3">
            <h3 className="text-lg font-black">
              {category === 'All' ? 'All Movies' : `${category} Panel`}
              <span className="ml-3 text-sm font-normal text-neutral-400">
                {categoryMovies.length} shown
              </span>
            </h3>
            <button
              onClick={() => addToCategory(category)}
              className="brand-gradient ml-auto rounded px-4 py-2 text-sm font-black text-[#052e12] transition"
            >
              ＋ Add movie{category === 'All' ? '' : ` to ${category}`}
            </button>
          </div>
          <ul className="divide-y divide-neutral-800">
            {categoryMovies.map(movieRow)}
            {categoryMovies.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-neutral-500">
                No movies here yet. Press “＋ Add movie” above to add one
                {category === 'All' ? '.' : ` to ${category}.`}
              </li>
            )}
          </ul>
        </div>
      </section>
    </main>
  );
}
