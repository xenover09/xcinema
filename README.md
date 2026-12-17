# Xcinema

A Netflix-style movie website with a hidden, password-locked admin panel.
Browse a catalog of movies in a dark, Netflix-like UI — hero banner,
Trending row, genre rows, search, and My List — and manage the whole
catalog yourself from the built-in **Admin panel**, where every movie gets
a watch/backlink URL that plays directly inside the site when you press
**Play**. The panel is not linked anywhere on the public site; it opens
only via the `/#admin` URL and asks for your admin password.

Built with React 18 + TypeScript + Vite + Tailwind CSS. It runs in two
modes, with the exact same design and features:

- **Local mode (default):** no backend; the catalog and admin password live
  in the browser's `localStorage`. Runs on any static host.
- **Backend mode (recommended):** a free Supabase backend holds the catalog
  and one real admin email + password login, so the same movies show for
  every visitor and the admin password works in every browser. See
  "Backend setup (Supabase)" below.

The seed catalog contains 42 public-domain / open-license classics
(Night of the Living Dead, Metropolis, Nosferatu, His Girl Friday, Detour, …) streaming from the
Internet Archive, so everything plays out of the box. Seed posters are real
theatrical poster artwork hosted on Wikimedia (Commons where available);
movies with no findable poster show a parrot-gradient title tile instead of
a video frame. The hero uses a clean dark parrot-gradient backdrop with the
featured poster shown crisply — never a stretched thumbnail.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
```

This type-checks the project and outputs a static site to `dist/`.
Preview the production build locally with:

```bash
npm run preview
```

## Deploy free on Netlify

1. Push this repo to GitHub.
2. On [netlify.com](https://www.netlify.com), choose **Add new site →
   Import an existing project** and pick this repository.
3. Build command: `npm run build` · Publish directory: `dist`
4. Deploy. No environment variables are needed.

The same `dist/` folder also works on GitHub Pages, Vercel, Cloudflare
Pages, or any static file host.

## Backend setup (Supabase) — ek hi admin ID, har browser mein

Bina backend ke admin password aur movies sirf usi browser mein rehte hain
jahan set kiye thay (incognito ya doosre browser mein nahi chalte). Free
Supabase backend lagane se **ek hi admin email + password** har browser mein
chalega, aur jo movies tum admin se add karo ge wo **sab visitors** ko
dikhengi. Design aur features bilkul waisay hi rahenge. Paisa nahi lagega.

Steps (sirf ek dafa):

1. [supabase.com](https://supabase.com) par free account banao aur **New
   project** banao (koi bhi naam, masalan `xcinema`; database password jo
   set karo wo sambhal kar rakho).
2. Project khul jaye to left menu mein **SQL Editor** kholo. Is repo ki
   file **`supabase-setup.sql`** ka sara text copy karo, us mein
   `YOUR_ADMIN_EMAIL` ko apni admin email se badlo (Find & Replace →
   Replace All), phir SQL Editor mein paste karke **Run** dabao. Is se
   movies table, security rules, poster storage aur 42 seed movies ban
   jayengi.
3. **Authentication → Users → Add user**: wahi admin email aur apna
   password lagao, **Auto Confirm User** ON rakho. Ye tumhari ek hi admin
   ID hai — yehi email/password har browser mein chalega.
4. **Authentication → Sign In / Providers → Email**: "Allow new users to
   sign up" **OFF** kar do, taake koi aur account na bana sake.
5. **Project Settings → API** se do cheezein copy karo: **Project URL** aur
   **anon public** key.
6. Netlify mein apni site kholo: **Site configuration → Environment
   variables** mein ye do variables add karo:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon public key
7. Netlify mein **Deploys → Trigger deploy → Deploy site** karke dobara
   deploy karo. Ab `/#admin` par email + password se login hoga, aur
   catalog sab ke liye ek jaisa hoga.

> **Fast playback update:** seed movies ab archive.org ke embed page ki
> jagah seedhi video file se chalti hain, is liye Play dabate hi movie
> jaldi shuru hoti hai — ye sab visitors ke liye hai. Agar tumhara
> database pehle se seed ho chuka hai to purani rows mein abhi bhi purane
> embed links honge; unhein badalne ke liye
> **`supabase-update-watch-urls.sql`** ka text ek dafa SQL Editor mein
> paste karke Run kar do (jo links tum ne khud badle hain wo nahi
> chheday jayenge).

⚠️ **service_role key kabhi kisi ko mat do aur website mein mat lagao** —
wo master key hai. Website mein sirf anon public key lagti hai; security
rules (RLS) ki wajah se us se sirf movies parhi ja sakti hain, badli sirf
tumhari admin email se ja sakti hain.

Agar ye variables na lagao to website purane local mode mein chalti rahegi —
kuch kharab nahi hoga.


## Admin panel & backlinks

The admin panel is hidden from visitors — there is no Admin button on the
site. Open it by adding `/#admin` to the site URL, e.g.
`https://your-site.netlify.app/#admin`.

- **First time:** you will be asked to set an admin password (enter it
  twice). Only a SHA-256 hash of the password is stored, in your browser's
  `localStorage` — the password itself is never saved or sent anywhere.
- **After that:** opening `/#admin` asks for the password. The correct
  password unlocks the panel for that browser tab session; closing the tab
  locks it again. Inside the panel you can **Lock** it immediately or
  **Change password** (current + new).
- Note: in local mode the password is set per browser. Set it the first
  time you open `/#admin` in your own browser, and don't share the
  `/#admin` link. In backend mode (see above) `/#admin` asks for your
  admin email + password instead, and the same login works everywhere.

- **Featured Movies panel:** a separate section at the top of the admin
  panel lists the movies currently featured in the big home-page banner.
  Pick any movie from the dropdown and press **★ Make featured** to feature
  it, or **Remove** to un-feature it — featured movies are entirely your
  own choice. If several movies are featured, the banner rotates through
  them every 8 seconds. You can also toggle ★ on any movie in its category
  panel or in the add/edit form.
- **Category panels:** below the form, every category (genre) has its own
  panel — Horror, Comedy, Crime, Drama, Sci-Fi, Animation, and any other
  genre in the catalog, plus an **All Movies** panel. Each panel lists that
  category's movies with Edit / Delete / ★ controls and a
  **＋ Add movie to <category>** button that opens the form with the genre
  already filled in. A movie with two genres appears in both panels;
  editing it anywhere edits the same movie.
- **Add a movie:** title, year, genres, rating, duration, description, the
  **watch / backlink URL**, and two pictures you **upload** from your
  device (no link needed):
  - **Poster picture** — shown on the movie tile and the featured card.
  - **Background thumbnail** — a separate wide picture shown behind the
    featured banner and the details popup, like Netflix.
  Uploaded pictures are shrunk/compressed in the browser and stored with
  the catalog in `localStorage`. Very large pictures are rejected with a
  message; if browser storage fills up, saving warns instead of silently
  losing the change. (A small "paste an image link instead" option is kept
  under each upload for remote images.)
- **Edit / delete** any existing movie, or **reset** the catalog back to
  the seed movies.
- Changes save instantly in `localStorage` and appear on the front end
  immediately. (Because storage is per-browser, each visitor sees the seed
  catalog plus their own edits; to change the catalog for everyone, edit
  `src/data/seedMovies.ts` and redeploy.)

Supported watch/backlink types — Play opens them in the in-site player:

| Link type | Example |
| --- | --- |
| YouTube | `https://www.youtube.com/watch?v=VIDEO_ID` or `https://youtu.be/VIDEO_ID` |
| Vimeo | `https://vimeo.com/123456789` |
| Direct video file | `https://example.com/movie.mp4` (`.mp4`, `.webm`, `.mov`) |
| Internet Archive | `https://archive.org/details/IDENTIFIER` or `…/embed/IDENTIFIER` |
| Any embeddable watch page | `https://example.com/watch/123` (loaded in an iframe) |

Note: some sites block being embedded in an iframe; for those, the player
shows a direct link to open the watch page instead.

Only add content you have the right to share.

## Project structure

```
src/
  App.tsx                  Views, search, genre filter, My List wiring
  types.ts                 Movie type
  data/seedMovies.ts       Seed catalog (42 public-domain classics)
  lib/storage.ts           localStorage load/save/reset helpers
  lib/supabase.ts          Optional backend config (env vars)
  lib/backend.ts           Supabase catalog/auth/storage data layer
  lib/player.ts            Watch/backlink URL -> playable source conversion
  components/
    Navbar.tsx             Logo, nav links, search
    AdminGate.tsx          Password lock for the hidden /#admin panel
    Hero.tsx               Featured banner with Play / More Info
    MovieRow.tsx           Horizontal scrolling row
    MovieCard.tsx          Short landscape tile with Play / + My List
    PosterImage.tsx        Poster with parrot-green gradient title fallback
    DetailsModal.tsx       More Info popup
    PlayerModal.tsx        In-site video player
    AdminPanel.tsx         Featured panel, category panels, add/edit/delete
    (lib/imageUpload.ts)   In-browser poster/backdrop upload + compression
```

## License

MIT. Seed movies are public-domain / open-license works hosted by the
Internet Archive; posters and streams remain the property of their
respective archives.

## Xcinema update notes

- Branding: **Xcinema** with a parrot-green gradient accent (logo, buttons,
  highlights). Movie tiles are short landscape (16:9) cards.
- Posters: archive thumbnails are small landscape images, so tiles are
  landscape to match; every poster sits on a parrot-green gradient tile with
  the movie title, so a slow/broken poster never shows a blank or
  broken-image tile. Posters lazy-load (`loading="lazy"`, async decoding);
  only the hero image loads eagerly. The admin panel code is split into its
  own chunk, so normal visitors never download it.
- Catalog refresh: the catalog storage key was bumped to
  `xcinema.catalog.v2`, so existing visitors receive the refreshed
  42-movie seed catalog on their next visit. Movies added by the owner in
  the admin panel are carried over, and My List is preserved.

- Featured/backdrop/uploads update: each movie now has a separate
  `backdropUrl` background thumbnail (seed movies default it to their
  poster), the hero banner uses it as its background image under dark +
  parrot-green overlays with the poster card kept separate, and the admin
  panel gained a dedicated Featured Movies section, per-category panels,
  and picture uploads (poster + background) instead of image links. The
  catalog storage key was bumped to `xcinema.catalog.v4`; migration
  preserves owner-added movies, featured choices, uploaded images, My List,
  and the admin password.
