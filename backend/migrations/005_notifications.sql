-- Powiadomienia powstają z komentarzy i polubień, więc wystarczy pamiętać,
-- kiedy użytkownik ostatnio je obejrzał. Starsze wpisy uznajemy za obejrzane.
SET LOCAL lock_timeout = '15s';

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS notifications_seen_at timestamptz NOT NULL DEFAULT now();
