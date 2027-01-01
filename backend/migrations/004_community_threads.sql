-- Wątki społeczności: posty także bez trasy, odpowiedzi i polubienia komentarzy.
-- Odpowiedzi korzystają z istniejącej kolumny shared_trail_comments.parent_id.
SET LOCAL lock_timeout = '15s';

ALTER TABLE public.shared_trails ALTER COLUMN trail_id DROP NOT NULL;

-- NOT VALID: dotyczy nowych wpisów, stare nie zatrzymają wdrożenia.
ALTER TABLE public.shared_trails
  DROP CONSTRAINT IF EXISTS shared_trails_not_empty,
  ADD CONSTRAINT shared_trails_not_empty
    CHECK (trail_id IS NOT NULL OR btrim(COALESCE(description, '')) <> '')
    NOT VALID;

CREATE INDEX IF NOT EXISTS shared_trails_created_at_idx
  ON public.shared_trails (created_at DESC);

CREATE TABLE IF NOT EXISTS public.shared_trail_comment_likes (
  user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  comment_id integer NOT NULL
    REFERENCES public.shared_trail_comments(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, comment_id)
);
CREATE INDEX IF NOT EXISTS shared_trail_comment_likes_comment_id_idx
  ON public.shared_trail_comment_likes (comment_id);

-- Historia aktywności wymaga nazwy, a wątek bez trasy ma tylko treść.
CREATE OR REPLACE FUNCTION public.shared_trail_title(shared_id integer)
  RETURNS text LANGUAGE sql STABLE AS $$
  SELECT COALESCE(t.name, left(s.description, 80), 'Wątek')
  FROM public.shared_trails s
  LEFT JOIN public.trails t ON t.id = s.trail_id
  WHERE s.id = shared_id
$$;

CREATE OR REPLACE FUNCTION public.log_comment_activity() RETURNS trigger
  LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO user_activities (user_id, action_type, target_id, target_name, created_at)
  VALUES (NEW.user_id, 'comment', NEW.shared_trail_id,
          public.shared_trail_title(NEW.shared_trail_id), NOW());
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_like_activity() RETURNS trigger
  LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO user_activities (user_id, action_type, target_id, target_name, created_at)
  VALUES (NEW.user_id, 'like', NEW.shared_trail_id,
          public.shared_trail_title(NEW.shared_trail_id), NOW());
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_shared_activity() RETURNS trigger
  LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO user_activities (user_id, action_type, target_id, target_name, created_at)
  VALUES (NEW.user_id,
          CASE WHEN NEW.trail_id IS NULL THEN 'post' ELSE 'share' END,
          NEW.id, public.shared_trail_title(NEW.id), NOW());
  RETURN NEW;
END;
$$;
