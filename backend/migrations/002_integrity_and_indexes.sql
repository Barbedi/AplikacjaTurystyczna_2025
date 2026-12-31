-- Zgodne ze starszą wersją backendu, żeby wdrożenie dało się cofnąć.
SET LOCAL lock_timeout = '15s';

-- Historia aktywności -------------------------------------------------------

-- Polubienie zapisywało się dodatkowo jako komentarz.
DROP TRIGGER IF EXISTS trg_comment_log ON public.shared_trail_likes;

-- Oba wpisy powstawały w jednej transakcji, więc mają identyczny czas.
DELETE FROM public.user_activities c
USING public.user_activities l
WHERE c.action_type = 'comment'
  AND l.action_type = 'like'
  AND l.user_id = c.user_id
  AND l.target_id = c.target_id
  AND l.created_at = c.created_at;

-- Trasa bez autora nie ma komu trafić do historii.
DROP TRIGGER IF EXISTS trg_trails_log ON public.trails;
CREATE TRIGGER trg_trails_log AFTER INSERT ON public.trails
  FOR EACH ROW WHEN (NEW.created_by IS NOT NULL)
  EXECUTE FUNCTION public.log_trails_activity();

-- Historia usuniętych kont.
DELETE FROM public.user_activities a
WHERE NOT EXISTS (SELECT 1 FROM public.users u WHERE u.id = a.user_id);

ALTER TABLE public.user_activities
  DROP CONSTRAINT IF EXISTS user_activities_user_id_fkey,
  ADD CONSTRAINT user_activities_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- Nagrania ------------------------------------------------------------------

UPDATE public.routes r SET user_id = NULL
WHERE user_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.users u WHERE u.id = r.user_id);

ALTER TABLE public.routes
  DROP CONSTRAINT IF EXISTS routes_user_id_fkey,
  ADD CONSTRAINT routes_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- Zdobyte szczyty: jeden wpis na użytkownika i szczyt -----------------------

-- Zostaje wpis zweryfikowany, potem ze zdjęciem, potem najstarszy.
DELETE FROM public.user_peaks
WHERE id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (
      PARTITION BY user_id, peak_id
      ORDER BY COALESCE(verified, false) DESC,
               (photo_url IS NOT NULL) DESC, created_at, id
    ) AS n
    FROM public.user_peaks
  ) ranked
  WHERE n > 1
);

ALTER TABLE public.user_peaks
  DROP CONSTRAINT IF EXISTS user_peaks_user_id_peak_id_key,
  ADD CONSTRAINT user_peaks_user_id_peak_id_key UNIQUE (user_id, peak_id);

-- Poprawki danych -----------------------------------------------------------

UPDATE public.trails SET is_public = false WHERE is_public IS NULL;
ALTER TABLE public.trails ALTER COLUMN is_public SET NOT NULL;

UPDATE public.trails SET region = 'Tatry'
WHERE lower(btrim(region)) = 'tatry' AND region <> 'Tatry';

UPDATE public.peaks SET region = 'Beskid Śląski' WHERE region = 'Beski Śląski';

-- Licznik stał na 1 mimo istniejących cech.
SELECT setval(
  'public.trail_features_id_seq',
  GREATEST((SELECT max(id) FROM public.trail_features),
           (SELECT last_value FROM public.trail_features_id_seq))
)
WHERE EXISTS (SELECT 1 FROM public.trail_features);

-- Indeksy na kluczach obcych ------------------------------------------------

CREATE INDEX IF NOT EXISTS trails_created_by_idx ON public.trails (created_by);
CREATE INDEX IF NOT EXISTS trails_public_region_idx ON public.trails (region) WHERE is_public;
CREATE INDEX IF NOT EXISTS trail_points_trail_id_idx ON public.trail_points (trail_id, point_order);
CREATE INDEX IF NOT EXISTS photos_trail_id_idx ON public.photos (trail_id);
CREATE INDEX IF NOT EXISTS trail_trail_features_feature_id_idx ON public.trail_trail_features (feature_id);
CREATE INDEX IF NOT EXISTS peak_collection_peaks_peak_id_idx ON public.peak_collection_peaks (peak_id);
CREATE INDEX IF NOT EXISTS reviews_trail_id_idx ON public.reviews (trail_id);
CREATE INDEX IF NOT EXISTS reviews_peak_id_idx ON public.reviews (peak_id);
CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON public.reviews (user_id);
CREATE INDEX IF NOT EXISTS favorite_trails_trail_id_idx ON public.favorite_trails (trail_id);
CREATE INDEX IF NOT EXISTS shared_trails_trail_id_idx ON public.shared_trails (trail_id);
CREATE INDEX IF NOT EXISTS shared_trail_likes_shared_trail_id_idx ON public.shared_trail_likes (shared_trail_id);
CREATE INDEX IF NOT EXISTS shared_trail_comments_shared_trail_id_idx ON public.shared_trail_comments (shared_trail_id);
CREATE INDEX IF NOT EXISTS shared_trail_comments_parent_id_idx ON public.shared_trail_comments (parent_id);
CREATE INDEX IF NOT EXISTS user_peaks_peak_id_idx ON public.user_peaks (peak_id);
CREATE INDEX IF NOT EXISTS user_activities_user_id_idx ON public.user_activities (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS routes_user_id_idx ON public.routes (user_id);
CREATE INDEX IF NOT EXISTS route_points_route_id_idx ON public.route_points (route_id);
