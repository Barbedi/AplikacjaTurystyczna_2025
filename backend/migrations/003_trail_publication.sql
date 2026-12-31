-- Zgłaszanie tras do publikacji. O widoczności nadal decyduje is_public:
--   submitted_at ustawione     - czeka na decyzję admina
--   rejection_reason ustawione - odrzucona
SET LOCAL lock_timeout = '15s';

ALTER TABLE public.trails
  ADD COLUMN IF NOT EXISTS submitted_at timestamptz,
  ADD COLUMN IF NOT EXISTS rejection_reason text;

CREATE INDEX IF NOT EXISTS trails_submitted_at_idx
  ON public.trails (submitted_at) WHERE submitted_at IS NOT NULL;

-- Logowanie i rejestracja nie rozróżniają wielkości liter w e-mailu.
CREATE INDEX IF NOT EXISTS users_email_lower_idx ON public.users (lower(email));
