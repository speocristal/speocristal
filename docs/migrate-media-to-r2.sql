-- Migrare URL-uri media → R2 (rulează în Supabase SQL Editor)
-- Înlocuiește NEW_PUBLIC cu NEXT_PUBLIC_MEDIA_URL (fără slash final).
-- Rulează mai întâi secțiunea PREVIEW, apoi UPDATE.

-- NEW_PUBLIC: https://pub-46c85fc04be747378ce776958faff16b.r2.dev
-- OLD_SUPABASE: https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/
-- OLD_AWS: https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com/

-- ========== PREVIEW (câte rânduri atingi) ==========
SELECT 'home_sponsori.logo_url' AS col, count(*) FROM home_sponsori
  WHERE logo_url LIKE '%supabase.co/storage%' OR logo_url LIKE '%amazonaws.com%'
UNION ALL SELECT 'pagini_hero.imagine_url', count(*) FROM pagini_hero
  WHERE imagine_url LIKE '%supabase.co/storage%' OR imagine_url LIKE '%amazonaws.com%'
UNION ALL SELECT 'noutati.imagine_coperta', count(*) FROM noutati
  WHERE imagine_coperta LIKE '%supabase.co/storage%' OR imagine_coperta LIKE '%amazonaws.com%'
UNION ALL SELECT 'pesteri.imagine_coperta', count(*) FROM pesteri
  WHERE imagine_coperta LIKE '%supabase.co/storage%' OR imagine_coperta LIKE '%amazonaws.com%';

-- ========== UPDATE coloane simple ==========
UPDATE home_sponsori SET logo_url = replace(logo_url,
  'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/')
WHERE logo_url LIKE 'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/%';

UPDATE home_sponsori SET logo_url = replace(logo_url,
  'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
WHERE logo_url LIKE 'https://amzn-speocristal-81.s3.%';

UPDATE pagini_hero SET imagine_url = replace(imagine_url,
  'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/')
WHERE imagine_url LIKE 'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/%';

UPDATE pagini_hero SET imagine_url = replace(imagine_url,
  'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
WHERE imagine_url LIKE 'https://amzn-speocristal-81.s3.%';

UPDATE noutati SET imagine_coperta = replace(imagine_coperta,
  'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/')
WHERE imagine_coperta LIKE 'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/%';

UPDATE pesteri SET imagine_coperta = replace(imagine_coperta,
  'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/')
WHERE imagine_coperta LIKE 'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/%';

UPDATE pesteri SET imagine_coperta = replace(imagine_coperta,
  'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
WHERE imagine_coperta LIKE 'https://amzn-speocristal-81.s3.%';

-- ========== Galerii (text[]) ==========
UPDATE noutati SET galerie = ARRAY(
  SELECT replace(replace(u,
    'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
    'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/'),
    'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
    'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
  FROM unnest(galerie) u)
WHERE EXISTS (SELECT 1 FROM unnest(galerie) u
  WHERE u LIKE '%supabase.co/storage%' OR u LIKE '%amazonaws.com%');

UPDATE pesteri SET galerie = ARRAY(
  SELECT replace(replace(u,
    'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
    'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/'),
    'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
    'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
  FROM unnest(galerie) u)
WHERE EXISTS (SELECT 1 FROM unnest(galerie) u
  WHERE u LIKE '%supabase.co/storage%' OR u LIKE '%amazonaws.com%');

UPDATE istorie_club SET galerie = ARRAY(
  SELECT replace(replace(u,
    'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
    'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/'),
    'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
    'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
  FROM unnest(galerie) u)
WHERE EXISTS (SELECT 1 FROM unnest(galerie) u
  WHERE u LIKE '%supabase.co/storage%' OR u LIKE '%amazonaws.com%');

-- HTML inline (rare)
UPDATE istorie_club SET descriere = replace(replace(descriere,
  'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev/'),
  'https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com',
  'https://pub-46c85fc04be747378ce776958faff16b.r2.dev')
WHERE descriere LIKE '%supabase.co/storage%' OR descriere LIKE '%amazonaws.com%';
