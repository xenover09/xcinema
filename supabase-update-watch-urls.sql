-- Xcinema — switch seed movies to direct video files (faster playback start)
-- Run once in Supabase Dashboard -> SQL Editor if your database was seeded
-- before this change. Only rows still pointing at the old archive.org
-- embed page are touched, so watch links you edited yourself stay as-is.

update public.movies set watch_url = 'https://archive.org/download/20000LeaguesUndertheSea/20000_Leagues_Under_the_Sea_512kb.mp4'
  where id = '20000LeaguesUndertheSea' and watch_url = 'https://archive.org/embed/20000LeaguesUndertheSea';
update public.movies set watch_url = 'https://archive.org/download/AStarIsBorn1937FullHDMovie/A%20Star%20Is%20Born%20%281937%29%20Full%20HD%20Movie.mp4'
  where id = 'AStarIsBorn1937FullHDMovie' and watch_url = 'https://archive.org/embed/AStarIsBorn1937FullHDMovie';
update public.movies set watch_url = 'https://archive.org/download/BattleshipPotemkin/Battleship_Potemkin_512kb.mp4'
  where id = 'BattleshipPotemkin' and watch_url = 'https://archive.org/embed/BattleshipPotemkin';
update public.movies set watch_url = 'https://archive.org/download/BeatTheDevil1953/BeatTheDevil1954_512kb.mp4'
  where id = 'BeatTheDevil1953' and watch_url = 'https://archive.org/embed/BeatTheDevil1953';
update public.movies set watch_url = 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls_512kb.mp4'
  where id = 'CarnivalofSouls' and watch_url = 'https://archive.org/embed/CarnivalofSouls';
update public.movies set watch_url = 'https://archive.org/download/Cosmos_War_of_the_Planets/Cosmos_War_of_the_Planets_512kb.mp4'
  where id = 'Cosmos_War_of_the_Planets' and watch_url = 'https://archive.org/embed/Cosmos_War_of_the_Planets';
update public.movies set watch_url = 'https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac_512kb.mp4'
  where id = 'Cyrano_DeBergerac' and watch_url = 'https://archive.org/embed/Cyrano_DeBergerac';
update public.movies set watch_url = 'https://archive.org/download/DOA1950/DOA%20%281950%29.mp4'
  where id = 'DOA1950' and watch_url = 'https://archive.org/embed/DOA1950';
update public.movies set watch_url = 'https://archive.org/download/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari/The_Cabinet_of_Dr._Caligari_512kb.mp4'
  where id = 'DasKabinettdesDoktorCaligariTheCabinetofDrCaligari' and watch_url = 'https://archive.org/embed/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari';
update public.movies set watch_url = 'https://archive.org/download/Horror_Express/Horror_Express_512kb.mp4'
  where id = 'Horror_Express' and watch_url = 'https://archive.org/embed/Horror_Express';
update public.movies set watch_url = 'https://archive.org/download/Killers_from_space/Killers_from_space_512kb.mp4'
  where id = 'Killers_from_space' and watch_url = 'https://archive.org/embed/Killers_from_space';
update public.movies set watch_url = 'https://archive.org/download/Metropolis1927EnglishVersion/Metropolis_1927_English_Version.mp4'
  where id = 'Metropolis1927EnglishVersion' and watch_url = 'https://archive.org/embed/Metropolis1927EnglishVersion';
update public.movies set watch_url = 'https://archive.org/download/Nosferatu1922/Nosferatu.mp4'
  where id = 'Nosferatu1922' and watch_url = 'https://archive.org/embed/Nosferatu1922';
update public.movies set watch_url = 'https://archive.org/download/Quicksand_clear/Quicksand.mp4'
  where id = 'Quicksand_clear' and watch_url = 'https://archive.org/embed/Quicksand_clear';
update public.movies set watch_url = 'https://archive.org/download/ScarletStreet/Scarlet_Street_512kb.mp4'
  where id = 'ScarletStreet' and watch_url = 'https://archive.org/embed/ScarletStreet';
update public.movies set watch_url = 'https://archive.org/download/Sita_Sings_the_Blues/Sita_Sings_the_Blues_small.mp4'
  where id = 'Sita_Sings_the_Blues' and watch_url = 'https://archive.org/embed/Sita_Sings_the_Blues';
update public.movies set watch_url = 'https://archive.org/download/TheFlyingDeuces/The_Flying_Deuces_512kb.mp4'
  where id = 'TheFlyingDeuces' and watch_url = 'https://archive.org/embed/TheFlyingDeuces';
update public.movies set watch_url = 'https://archive.org/download/TheGeneral_201312/The-General-v2.mp4'
  where id = 'TheGeneral_201312' and watch_url = 'https://archive.org/embed/TheGeneral_201312';
update public.movies set watch_url = 'https://archive.org/download/TheLastManOnEarth_72/the_last_man_on_earth.mp4'
  where id = 'TheLastManOnEarth_72' and watch_url = 'https://archive.org/embed/TheLastManOnEarth_72';
update public.movies set watch_url = 'https://archive.org/download/ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4'
  where id = 'ThePhantomoftheOpera' and watch_url = 'https://archive.org/embed/ThePhantomoftheOpera';
update public.movies set watch_url = 'https://archive.org/download/VoyagetothePlanetofPrehistoricWomen/VoyagetothePlanetofPrehistoricWomen_512kb.mp4'
  where id = 'VoyagetothePlanetofPrehistoricWomen' and watch_url = 'https://archive.org/embed/VoyagetothePlanetofPrehistoricWomen';
update public.movies set watch_url = 'https://archive.org/download/abraham_lincoln/abraham_lincoln_512kb.mp4'
  where id = 'abraham_lincoln' and watch_url = 'https://archive.org/embed/abraham_lincoln';
update public.movies set watch_url = 'https://archive.org/download/charlie_chaplin_film_fest/charlie_chaplin_film_fest_512kb.mp4'
  where id = 'charlie_chaplin_film_fest' and watch_url = 'https://archive.org/embed/charlie_chaplin_film_fest';
update public.movies set watch_url = 'https://archive.org/download/dressed_to_kill/dressed_to_kill_512kb.mp4'
  where id = 'dressed_to_kill' and watch_url = 'https://archive.org/embed/dressed_to_kill';
update public.movies set watch_url = 'https://archive.org/download/gullivers_travels1939/gullivers_travels1939_512kb.mp4'
  where id = 'gullivers_travels1939' and watch_url = 'https://archive.org/embed/gullivers_travels1939';
update public.movies set watch_url = 'https://archive.org/download/his_girl_friday/his_girl_friday_512kb.mp4'
  where id = 'his_girl_friday' and watch_url = 'https://archive.org/embed/his_girl_friday';
update public.movies set watch_url = 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill_512kb.mp4'
  where id = 'house_on_haunted_hill_ipod' and watch_url = 'https://archive.org/embed/house_on_haunted_hill_ipod';
update public.movies set watch_url = 'https://archive.org/download/kansascityconfidencial/kansascityconfidencial_512kb.mp4'
  where id = 'kansascityconfidencial' and watch_url = 'https://archive.org/embed/kansascityconfidencial';
update public.movies set watch_url = 'https://archive.org/download/little_princess/little_princess_512kb.mp4'
  where id = 'little_princess' and watch_url = 'https://archive.org/embed/little_princess';
update public.movies set watch_url = 'https://archive.org/download/lost_world/lost_world_512kb.mp4'
  where id = 'lost_world' and watch_url = 'https://archive.org/embed/lost_world';
update public.movies set watch_url = 'https://archive.org/download/mclintok_widescreen/McLintock_512kb.mp4'
  where id = 'mclintok_widescreen' and watch_url = 'https://archive.org/embed/mclintok_widescreen';
update public.movies set watch_url = 'https://archive.org/download/meet_john_doe/meet_john_doe_512kb.mp4'
  where id = 'meet_john_doe' and watch_url = 'https://archive.org/embed/meet_john_doe';
update public.movies set watch_url = 'https://archive.org/download/my_favorite_brunette/my_favorite_brunette_512kb.mp4'
  where id = 'my_favorite_brunette' and watch_url = 'https://archive.org/embed/my_favorite_brunette';
update public.movies set watch_url = 'https://archive.org/download/night_of_the_living_dead_dvd/Night.mp4'
  where id = 'night_of_the_living_dead_dvd' and watch_url = 'https://archive.org/embed/night_of_the_living_dead_dvd';
update public.movies set watch_url = 'https://archive.org/download/penny_serenade/penny_serenade_512kb.mp4'
  where id = 'penny_serenade' and watch_url = 'https://archive.org/embed/penny_serenade';
update public.movies set watch_url = 'https://archive.org/download/plan-9-from-outer-space/plan-9-from-outer-space.mp4'
  where id = 'plan-9-from-outer-space' and watch_url = 'https://archive.org/embed/plan-9-from-outer-space';
update public.movies set watch_url = 'https://archive.org/download/steamboat_bill_ipod/steamboat_bill_512kb.mp4'
  where id = 'steamboat_bill_ipod' and watch_url = 'https://archive.org/embed/steamboat_bill_ipod';
update public.movies set watch_url = 'https://archive.org/download/suddenly/suddenly_512kb.mp4'
  where id = 'suddenly' and watch_url = 'https://archive.org/embed/suddenly';
update public.movies set watch_url = 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4'
  where id = 'superman_1941' and watch_url = 'https://archive.org/embed/superman_1941';
update public.movies set watch_url = 'https://archive.org/download/the_brain_that_wouldnt_die/the_brain_that_wouldnt_die_512kb.mp4'
  where id = 'the_brain_that_wouldnt_die' and watch_url = 'https://archive.org/embed/the_brain_that_wouldnt_die';
update public.movies set watch_url = 'https://archive.org/download/the_stranger_1946/the_stranger_1946.mp4'
  where id = 'the_stranger_1946' and watch_url = 'https://archive.org/embed/the_stranger_1946';
