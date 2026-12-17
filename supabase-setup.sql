-- =====================================================================
-- Xcinema — Supabase backend setup
-- =====================================================================
-- HOW TO USE (one time):
--   1. Replace YOUR_ADMIN_EMAIL below with the email you will log in with.
--      Use Find & Replace -> Replace All so every occurrence is changed.
--   2. Paste this whole file into Supabase Dashboard -> SQL Editor -> Run.
--   3. Create that admin user: Authentication -> Users -> Add user
--      (same email + your password, "Auto Confirm User" ON).
--   4. Turn OFF public sign-ups: Authentication -> Sign In / Providers
--      -> Email -> disable "Allow new users to sign up".
-- Safe to run again: existing movies are kept (ON CONFLICT DO NOTHING).
-- =====================================================================

-- ---------- Movies table ----------
-- id is text (not uuid) on purpose: the app's existing movie ids
-- (seed ids like 'Nosferatu1922', admin ids like 'movie-...') are kept
-- exactly as they are, so My List and everything else keep working.
create table if not exists public.movies (
  id           text primary key,
  title        text not null,
  year         int not null,
  genres       text[] not null default '{}',
  rating       numeric not null default 0,
  duration     text not null default '',
  description  text not null default '',
  poster_url   text not null default '',
  backdrop_url text not null default '',
  watch_url    text not null,
  featured     boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ---------- Row-level security: everyone reads, only admin writes ----------
alter table public.movies enable row level security;

drop policy if exists "movies public read" on public.movies;
create policy "movies public read"
  on public.movies for select
  using (true);

drop policy if exists "movies admin insert" on public.movies;
create policy "movies admin insert"
  on public.movies for insert
  with check (auth.email() = 'YOUR_ADMIN_EMAIL');

drop policy if exists "movies admin update" on public.movies;
create policy "movies admin update"
  on public.movies for update
  using (auth.email() = 'YOUR_ADMIN_EMAIL')
  with check (auth.email() = 'YOUR_ADMIN_EMAIL');

drop policy if exists "movies admin delete" on public.movies;
create policy "movies admin delete"
  on public.movies for delete
  using (auth.email() = 'YOUR_ADMIN_EMAIL');

-- ---------- Poster/backdrop image storage ----------
insert into storage.buckets (id, name, public)
values ('posters', 'posters', true)
on conflict (id) do nothing;

drop policy if exists "posters public read" on storage.objects;
create policy "posters public read"
  on storage.objects for select
  using (bucket_id = 'posters');

drop policy if exists "posters admin insert" on storage.objects;
create policy "posters admin insert"
  on storage.objects for insert
  with check (bucket_id = 'posters' and auth.email() = 'YOUR_ADMIN_EMAIL');

drop policy if exists "posters admin update" on storage.objects;
create policy "posters admin update"
  on storage.objects for update
  using (bucket_id = 'posters' and auth.email() = 'YOUR_ADMIN_EMAIL')
  with check (bucket_id = 'posters' and auth.email() = 'YOUR_ADMIN_EMAIL');

drop policy if exists "posters admin delete" on storage.objects;
create policy "posters admin delete"
  on storage.objects for delete
  using (bucket_id = 'posters' and auth.email() = 'YOUR_ADMIN_EMAIL');

-- ---------- Seed catalog: 42 public-domain classics ----------
insert into public.movies
  (id, title, year, genres, rating, duration, description, poster_url, backdrop_url, watch_url, featured)
values
  ('Nosferatu1922', 'Nosferatu', 1922, ARRAY['Horror']::text[], 7.9, '1h 34m', 'F. W. Murnau''s unauthorized Dracula adaptation: Count Orlok leaves his Transylvanian castle and brings plague and terror to a quiet German town. A cornerstone of horror cinema.', 'https://en.wikipedia.org/wiki/Special:FilePath/Nosferatu%20poster%20(Albin%20Grau%2C%201922)%201.jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Nosferatu%20poster%20(Albin%20Grau%2C%201922)%201.jpg?width=500', 'https://archive.org/download/Nosferatu1922/Nosferatu.mp4', true),
  ('house_on_haunted_hill_ipod', 'House on Haunted Hill', 1959, ARRAY['Horror']::text[], 6.8, '1h 15m', 'Vincent Price offers five strangers $10,000 each to survive one night in a haunted mansion. William Castle''s beloved haunted-house classic.', 'https://commons.wikimedia.org/wiki/Special:FilePath/House%20on%20Haunted%20Hill.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/House%20on%20Haunted%20Hill.jpg?width=500', 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill_512kb.mp4', true),
  ('CarnivalofSouls', 'Carnival of Souls', 1962, ARRAY['Horror']::text[], 7, '1h 18m', 'After surviving a car crash, a church organist is haunted by a ghoulish figure and drawn to an abandoned carnival pavilion. Eerie, dreamlike low-budget masterpiece.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Carnival%20of%20Souls%20(1962%20one-sheet%20poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Carnival%20of%20Souls%20(1962%20one-sheet%20poster).jpg?width=500', 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls_512kb.mp4', false),
  ('ThePhantomoftheOpera', 'The Phantom of the Opera', 1925, ARRAY['Horror', 'Drama']::text[], 7.5, '1h 47m', 'Lon Chaney stars as the disfigured Phantom who haunts the Paris Opera House and obsesses over a young singer. The definitive silent horror spectacle.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Phantom%20of%20the%20opera%201925%20poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Phantom%20of%20the%20opera%201925%20poster.jpg?width=500', 'https://archive.org/download/ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4', false),
  ('the_brain_that_wouldnt_die', 'The Brain That Wouldn''t Die', 1962, ARRAY['Horror', 'Sci-Fi']::text[], 4.5, '1h 22m', 'A surgeon keeps his fiancée''s severed head alive in a tray while he searches for a new body for her. Cult drive-in horror at its wildest.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Brainthatwouldntdie%20film%20poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Brainthatwouldntdie%20film%20poster.jpg?width=500', 'https://archive.org/download/the_brain_that_wouldnt_die/the_brain_that_wouldnt_die_512kb.mp4', false),
  ('Horror_Express', 'Horror Express', 1972, ARRAY['Horror']::text[], 6.2, '1h 28m', 'Christopher Lee and Peter Cushing face a prehistoric creature that possesses passengers aboard the Trans-Siberian Express.', '', '', 'https://archive.org/download/Horror_Express/Horror_Express_512kb.mp4', false),
  ('DasKabinettdesDoktorCaligariTheCabinetofDrCaligari', 'The Cabinet of Dr. Caligari', 1920, ARRAY['Horror', 'Drama']::text[], 8, '1h 17m', 'A hypnotist uses a sleepwalker to commit murders in a twisted, expressionist world of painted shadows. One of the most influential films ever made.', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20Cabinet%20of%20Doctor%20Caligari%20Movie%20poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20Cabinet%20of%20Doctor%20Caligari%20Movie%20poster.jpg?width=500', 'https://archive.org/download/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari/The_Cabinet_of_Dr._Caligari_512kb.mp4', false),
  ('VoyagetothePlanetofPrehistoricWomen', 'Voyage to the Planet of Prehistoric Women', 1968, ARRAY['Sci-Fi']::text[], 2.9, '1h 20m', 'Astronauts stranded on Venus encounter a tribe of telepathic women who worship a pterodactyl god. Roger Corman''s famously strange space odyssey.', '', '', 'https://archive.org/download/VoyagetothePlanetofPrehistoricWomen/VoyagetothePlanetofPrehistoricWomen_512kb.mp4', false),
  ('Killers_from_space', 'Killers from Space', 1954, ARRAY['Sci-Fi']::text[], 4, '1h 11m', 'A scientist who survives a plane crash discovers bug-eyed aliens plotting to wipe out humanity with giant insects.', '', '', 'https://archive.org/download/Killers_from_space/Killers_from_space_512kb.mp4', false),
  ('Cosmos_War_of_the_Planets', 'Cosmos: War of the Planets', 1977, ARRAY['Sci-Fi']::text[], 3.4, '1h 29m', 'An Italian space crew answers a distress signal and battles a rogue supercomputer on a distant planet.', 'https://en.wikipedia.org/wiki/Special:FilePath/Anno-zero-guerra-nello-spazio-italian-movie-poster-md.jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Anno-zero-guerra-nello-spazio-italian-movie-poster-md.jpg?width=500', 'https://archive.org/download/Cosmos_War_of_the_Planets/Cosmos_War_of_the_Planets_512kb.mp4', false),
  ('lost_world', 'The Lost World', 1925, ARRAY['Adventure', 'Sci-Fi']::text[], 6.9, '1h 46m', 'Professor Challenger leads an expedition to a plateau where dinosaurs still roam. Groundbreaking stop-motion effects by Willis O''Brien.', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20Lost%20World%20(1925)%20-%20film%20poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20Lost%20World%20(1925)%20-%20film%20poster.jpg?width=500', 'https://archive.org/download/lost_world/lost_world_512kb.mp4', false),
  ('20000LeaguesUndertheSea', '20,000 Leagues Under the Sea', 1916, ARRAY['Adventure']::text[], 6.1, '1h 45m', 'Jules Verne''s undersea adventure brought to the screen with pioneering underwater photography aboard Captain Nemo''s Nautilus.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%2020%2C000%20Leagues%20under%20the%20Sea%20(1916).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%2020%2C000%20Leagues%20under%20the%20Sea%20(1916).jpg?width=500', 'https://archive.org/download/20000LeaguesUndertheSea/20000_Leagues_Under_the_Sea_512kb.mp4', false),
  ('detour_1945', 'Detour', 1945, ARRAY['Crime', 'Noir']::text[], 7.3, '1h 08m', 'A hitchhiking pianist picks up the wrong woman and spirals into blackmail and murder. The leanest, meanest film noir ever made.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Detour%20(poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Detour%20(poster).jpg?width=500', 'https://archive.org/embed/detour_1945', true),
  ('the_stranger_1946', 'The Stranger', 1946, ARRAY['Crime', 'Noir']::text[], 7.3, '1h 35m', 'Orson Welles directs and stars as a Nazi war criminal hiding in small-town America, hunted by an investigator who knows his secret.', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20Stranger%20(1946%20film%20poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20Stranger%20(1946%20film%20poster).jpg?width=500', 'https://archive.org/download/the_stranger_1946/the_stranger_1946.mp4', false),
  ('ScarletStreet', 'Scarlet Street', 1945, ARRAY['Crime', 'Noir']::text[], 7.7, '1h 43m', 'A meek cashier and amateur painter is seduced and swindled by a femme fatale in Fritz Lang''s darkest noir.', '', '', 'https://archive.org/download/ScarletStreet/Scarlet_Street_512kb.mp4', false),
  ('suddenly', 'Suddenly', 1954, ARRAY['Crime', 'Thriller']::text[], 6.9, '1h 15m', 'Frank Sinatra plays a would-be presidential assassin who takes a family hostage in their own home. Tense and ahead of its time.', 'https://en.wikipedia.org/wiki/Special:FilePath/Suddenly%20(1954%20movie%20poster).jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Suddenly%20(1954%20movie%20poster).jpg?width=500', 'https://archive.org/download/suddenly/suddenly_512kb.mp4', false),
  ('Quicksand_clear', 'Quicksand', 1950, ARRAY['Crime', 'Noir']::text[], 6.7, '1h 19m', 'Mickey Rooney borrows twenty dollars from the till for a date and sinks deeper into crime with every attempt to pay it back.', 'https://en.wikipedia.org/wiki/Special:FilePath/Quicksand%20(1950%20movie%20poster).jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Quicksand%20(1950%20movie%20poster).jpg?width=500', 'https://archive.org/download/Quicksand_clear/Quicksand.mp4', false),
  ('dressed_to_kill', 'Dressed to Kill', 1946, ARRAY['Crime', 'Mystery']::text[], 6.8, '1h 12m', 'Sherlock Holmes and Dr. Watson hunt for stolen Bank of England plates hidden inside three music boxes.', '', '', 'https://archive.org/download/dressed_to_kill/dressed_to_kill_512kb.mp4', false),
  ('his_girl_friday', 'His Girl Friday', 1940, ARRAY['Comedy']::text[], 7.8, '1h 32m', 'A newspaper editor schemes to win back his star reporter — who also happens to be his ex-wife. The fastest-talking screwball comedy ever made.', 'https://commons.wikimedia.org/wiki/Special:FilePath/His%20Girl%20Friday%20(1940%20poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/His%20Girl%20Friday%20(1940%20poster).jpg?width=500', 'https://archive.org/download/his_girl_friday/his_girl_friday_512kb.mp4', true),
  ('TheFlyingDeuces', 'The Flying Deuces', 1939, ARRAY['Comedy']::text[], 6.8, '1h 09m', 'Laurel and Hardy join the French Foreign Legion to forget a broken heart, with predictably disastrous results.', '', '', 'https://archive.org/download/TheFlyingDeuces/The_Flying_Deuces_512kb.mp4', false),
  ('my_favorite_brunette', 'My Favorite Brunette', 1947, ARRAY['Comedy', 'Crime']::text[], 6.9, '1h 27m', 'Bob Hope is a baby photographer mistaken for a hard-boiled private detective in this affectionate noir spoof.', '', '', 'https://archive.org/download/my_favorite_brunette/my_favorite_brunette_512kb.mp4', false),
  ('charlie_chaplin_film_fest', 'Charlie Chaplin Festival', 1938, ARRAY['Comedy']::text[], 7.5, 'Collection', 'A festival of classic Charlie Chaplin shorts featuring the Little Tramp at his most inventive and beloved.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%20A%20Dog''s%20Life%2001.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%20A%20Dog''s%20Life%2001.jpg?width=500', 'https://archive.org/download/charlie_chaplin_film_fest/charlie_chaplin_film_fest_512kb.mp4', false),
  ('meet_john_doe', 'Meet John Doe', 1941, ARRAY['Drama']::text[], 7.5, '2h 02m', 'Frank Capra''s story of a drifter hired to impersonate a fictional everyman, who becomes the face of a movement he cannot control.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%20Meet%20John%20Doe%2001.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%20Meet%20John%20Doe%2001.jpg?width=500', 'https://archive.org/download/meet_john_doe/meet_john_doe_512kb.mp4', false),
  ('abraham_lincoln', 'Abraham Lincoln', 1930, ARRAY['Drama']::text[], 6.4, '1h 37m', 'D. W. Griffith''s sound-era biography of Lincoln, from his Kentucky youth to the Civil War and beyond.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%20Abraham%20Lincoln%20(1930)%2001.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poster%20-%20Abraham%20Lincoln%20(1930)%2001.jpg?width=500', 'https://archive.org/download/abraham_lincoln/abraham_lincoln_512kb.mp4', false),
  ('Cyrano_DeBergerac', 'Cyrano de Bergerac', 1950, ARRAY['Drama', 'Romance']::text[], 7.2, '1h 53m', 'José Ferrer won the Oscar as the big-nosed swordsman-poet who woos Roxane on behalf of another man.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Cyrano%20de%20Bergerac%20(1951%20poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Cyrano%20de%20Bergerac%20(1951%20poster).jpg?width=500', 'https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac_512kb.mp4', false),
  ('BattleshipPotemkin', 'Battleship Potemkin', 1925, ARRAY['Drama']::text[], 7.9, '1h 15m', 'Sergei Eisenstein''s revolutionary masterpiece, famous for the Odessa Steps sequence — a landmark of editing and montage.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Vintage%20Potemkin.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Vintage%20Potemkin.jpg?width=500', 'https://archive.org/download/BattleshipPotemkin/Battleship_Potemkin_512kb.mp4', false),
  ('gullivers_travels1939', 'Gulliver''s Travels', 1939, ARRAY['Animation', 'Family']::text[], 6.7, '1h 16m', 'The Fleischer brothers'' Technicolor animated feature: Gulliver washes ashore in Lilliput, land of tiny people.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gullivers%20travel%20poster%201.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gullivers%20travel%20poster%201.jpg?width=500', 'https://archive.org/download/gullivers_travels1939/gullivers_travels1939_512kb.mp4', false),
  ('superman_1941', 'Superman', 1941, ARRAY['Animation', 'Action']::text[], 7.6, '10m', 'The Fleischer Studios'' first Superman cartoon: the Man of Steel battles a mad scientist''s death ray. Stunning hand-drawn animation.', '', '', 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4', false),
  ('Sita_Sings_the_Blues', 'Sita Sings the Blues', 2008, ARRAY['Animation', 'Drama']::text[], 7.7, '1h 22m', 'Nina Paley''s acclaimed animated retelling of the Ramayana, set to 1920s jazz recordings. Released freely by its creator.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sita%20STB%20Poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sita%20STB%20Poster.jpg?width=500', 'https://archive.org/download/Sita_Sings_the_Blues/Sita_Sings_the_Blues_small.mp4', false),
  ('little_princess', 'The Little Princess', 1939, ARRAY['Family', 'Drama']::text[], 7.1, '1h 33m', 'Shirley Temple stars as a wealthy schoolgirl reduced to servitude when her father is reported missing in the Boer War.', 'https://en.wikipedia.org/wiki/Special:FilePath/Poster%20of%20the%20movie%20The%20Little%20Princess.jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Poster%20of%20the%20movie%20The%20Little%20Princess.jpg?width=500', 'https://archive.org/download/little_princess/little_princess_512kb.mp4', false),
  ('night_of_the_living_dead_dvd', 'Night of the Living Dead', 1968, ARRAY['Horror']::text[], 7.8, '1h 36m', 'George A. Romero''s groundbreaking zombie classic: strangers barricade themselves in a farmhouse as the dead rise outside.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Night%20Of%20The%20Living%20Dead%20(1968)%20-%20Poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Night%20Of%20The%20Living%20Dead%20(1968)%20-%20Poster.jpg?width=500', 'https://archive.org/download/night_of_the_living_dead_dvd/Night.mp4', true),
  ('Metropolis1927EnglishVersion', 'Metropolis', 1927, ARRAY['Sci-Fi', 'Drama']::text[], 8.3, '2h 33m', 'Fritz Lang''s visionary silent epic of a futuristic city divided between workers below and rulers above. The film that invented sci-fi cinema.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Boris%20Bilinski%20-%20Filmplakat%20f%C3%BCr%20Metropolis%20restored.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Boris%20Bilinski%20-%20Filmplakat%20f%C3%BCr%20Metropolis%20restored.jpg?width=500', 'https://archive.org/download/Metropolis1927EnglishVersion/Metropolis_1927_English_Version.mp4', true),
  ('TheGeneral_201312', 'The General', 1926, ARRAY['Comedy', 'Action']::text[], 8.1, '1h 18m', 'Buster Keaton chases his stolen locomotive through enemy lines in the greatest silent action-comedy ever made.', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20General%20(1926)%20-%20Movie%20Poster%202.png?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20General%20(1926)%20-%20Movie%20Poster%202.png?width=500', 'https://archive.org/download/TheGeneral_201312/The-General-v2.mp4', false),
  ('mclintok_widescreen', 'McLintock!', 1963, ARRAY['Western', 'Comedy']::text[], 7.1, '2h 07m', 'John Wayne and Maureen O''Hara spar in this rowdy, big-hearted western comedy about a cattle baron and his estranged wife.', 'https://en.wikipedia.org/wiki/Special:FilePath/Mclintockposter.jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Mclintockposter.jpg?width=500', 'https://archive.org/download/mclintok_widescreen/McLintock_512kb.mp4', false),
  ('TheLastManOnEarth_72', 'The Last Man on Earth', 1964, ARRAY['Horror', 'Sci-Fi']::text[], 6.9, '1h 26m', 'Vincent Price is the last living man in a world of vampires, hunting them by day and barricading himself by night.', '', '', 'https://archive.org/download/TheLastManOnEarth_72/the_last_man_on_earth.mp4', false),
  ('DOA1950', 'D.O.A.', 1950, ARRAY['Crime', 'Noir']::text[], 7.2, '1h 23m', 'A man poisoned with a slow-acting toxin has only days to find his own killer. A breathless noir race against death.', 'https://commons.wikimedia.org/wiki/Special:FilePath/D.O.A.%20(1950%20poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/D.O.A.%20(1950%20poster).jpg?width=500', 'https://archive.org/download/DOA1950/DOA%20%281950%29.mp4', false),
  ('kansascityconfidencial', 'Kansas City Confidential', 1952, ARRAY['Crime', 'Noir']::text[], 7.3, '1h 39m', 'Framed for a bank robbery he did not commit, an ex-con tracks down the masked gang that set him up.', '', '', 'https://archive.org/download/kansascityconfidencial/kansascityconfidencial_512kb.mp4', false),
  ('BeatTheDevil1953', 'Beat the Devil', 1953, ARRAY['Comedy', 'Adventure']::text[], 6.8, '1h 29m', 'Humphrey Bogart and a boatload of schemers chase uranium riches in John Huston''s witty, offbeat adventure.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Beat-the-devil-movie-poster-1953%2C%202.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Beat-the-devil-movie-poster-1953%2C%202.jpg?width=500', 'https://archive.org/download/BeatTheDevil1953/BeatTheDevil1954_512kb.mp4', false),
  ('steamboat_bill_ipod', 'Steamboat Bill, Jr.', 1928, ARRAY['Comedy']::text[], 7.9, '1h 10m', 'Buster Keaton battles a cyclone in the famous falling-house stunt — silent comedy at its most daring.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Steamboat%20bill%20poster.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Steamboat%20bill%20poster.jpg?width=500', 'https://archive.org/download/steamboat_bill_ipod/steamboat_bill_512kb.mp4', false),
  ('AStarIsBorn1937FullHDMovie', 'A Star Is Born', 1937, ARRAY['Drama', 'Romance']::text[], 7.3, '1h 51m', 'The original Technicolor classic: a rising young actress eclipses the fading, self-destructive star who discovered her.', 'https://commons.wikimedia.org/wiki/Special:FilePath/A%20Star%20Is%20Born%20(1937%20film%20poster).jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/A%20Star%20Is%20Born%20(1937%20film%20poster).jpg?width=500', 'https://archive.org/download/AStarIsBorn1937FullHDMovie/A%20Star%20Is%20Born%20%281937%29%20Full%20HD%20Movie.mp4', false),
  ('penny_serenade', 'Penny Serenade', 1941, ARRAY['Drama', 'Romance']::text[], 7.3, '1h 59m', 'Cary Grant and Irene Dunne adopt a baby and weather joy and heartbreak in George Stevens'' beloved tearjerker.', 'https://en.wikipedia.org/wiki/Special:FilePath/Penny%20Serenade%201941%20Poster.jpg?width=500', 'https://en.wikipedia.org/wiki/Special:FilePath/Penny%20Serenade%201941%20Poster.jpg?width=500', 'https://archive.org/download/penny_serenade/penny_serenade_512kb.mp4', false),
  ('plan-9-from-outer-space', 'Plan 9 from Outer Space', 1959, ARRAY['Sci-Fi', 'Horror']::text[], 4, '1h 19m', 'Ed Wood''s legendary cult classic: aliens resurrect the dead to stop humanity from building a doomsday weapon.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Plan%209%20from%20Outer%20Space%2C%20poster%2C%20gtfy.07034.jpg?width=500', 'https://commons.wikimedia.org/wiki/Special:FilePath/Plan%209%20from%20Outer%20Space%2C%20poster%2C%20gtfy.07034.jpg?width=500', 'https://archive.org/download/plan-9-from-outer-space/plan-9-from-outer-space.mp4', false)
on conflict (id) do nothing;
