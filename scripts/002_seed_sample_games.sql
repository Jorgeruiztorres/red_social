-- Insert sample games for testing
INSERT INTO public.games (title, description, cover_image_url, genre, platform, release_date, developer, publisher, metacritic_score) VALUES
  (
    'Elden Ring',
    'A dark fantasy action RPG with an expansive open world created by FromSoftware and George R.R. Martin.',
    '/placeholder.svg?height=400&width=300',
    ARRAY['Action', 'RPG', 'Dark Fantasy'],
    ARRAY['PC', 'PlayStation 5', 'Xbox Series X/S'],
    '2022-02-25',
    'FromSoftware',
    'Bandai Namco',
    96
  ),
  (
    'The Legend of Zelda: Breath of the Wild',
    'An open-world action-adventure game that redefines the Zelda series.',
    '/placeholder.svg?height=400&width=300',
    ARRAY['Action', 'Adventure', 'Open World'],
    ARRAY['Nintendo Switch', 'Wii U'],
    '2017-03-03',
    'Nintendo',
    'Nintendo',
    97
  ),
  (
    'Red Dead Redemption 2',
    'An epic tale of life in Americas unforgiving heartland, featuring a vast and atmospheric world.',
    '/placeholder.svg?height=400&width=300',
    ARRAY['Action', 'Adventure', 'Western'],
    ARRAY['PC', 'PlayStation 4', 'Xbox One'],
    '2018-10-26',
    'Rockstar Games',
    'Rockstar Games',
    97
  ),
  (
    'Cyberpunk 2077',
    'An open-world, action-adventure RPG set in the dark future of Night City.',
    '/placeholder.svg?height=400&width=300',
    ARRAY['RPG', 'Action', 'Sci-Fi'],
    ARRAY['PC', 'PlayStation 5', 'Xbox Series X/S'],
    '2020-12-10',
    'CD Projekt Red',
    'CD Projekt',
    86
  ),
  (
    'Baldurs Gate 3',
    'A story-rich, party-based RPG set in the Dungeons & Dragons universe.',
    '/placeholder.svg?height=400&width=300',
    ARRAY['RPG', 'Strategy', 'Fantasy'],
    ARRAY['PC', 'PlayStation 5', 'Xbox Series X/S'],
    '2023-08-03',
    'Larian Studios',
    'Larian Studios',
    96
  ),
  (
    'Hades',
    'A rogue-like dungeon crawler where you defy the god of the dead.',
    '/placeholder.svg?height=400&width=300',
    ARRAY['Action', 'Roguelike', 'Indie'],
    ARRAY['PC', 'Nintendo Switch', 'PlayStation 5'],
    '2020-09-17',
    'Supergiant Games',
    'Supergiant Games',
    93
  );

-- Insert sample achievements for Elden Ring
INSERT INTO public.achievements (game_id, title, description, difficulty, points)
SELECT 
  id,
  'Elden Lord',
  'Complete the game and become the Elden Lord',
  'medium',
  100
FROM public.games WHERE title = 'Elden Ring'
UNION ALL
SELECT 
  id,
  'Shardbearer',
  'Defeat any Shardbearer boss',
  'medium',
  50
FROM public.games WHERE title = 'Elden Ring'
UNION ALL
SELECT 
  id,
  'Legendary Armaments',
  'Acquire all legendary armaments',
  'very_hard',
  150
FROM public.games WHERE title = 'Elden Ring';

-- Insert sample achievements for Hades
INSERT INTO public.achievements (game_id, title, description, difficulty, points)
SELECT 
  id,
  'Escaped Underworld',
  'Complete your first successful escape attempt',
  'medium',
  75
FROM public.games WHERE title = 'Hades'
UNION ALL
SELECT 
  id,
  'Musician and Muse',
  'Unlock all songs in the game',
  'hard',
  100
FROM public.games WHERE title = 'Hades';
