-- Grupy: wspólna trasa, rozmowa i plan działania dla osób, które znają kod.
CREATE TABLE IF NOT EXISTS public.hiking_groups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL,
  code varchar(12) NOT NULL UNIQUE,
  owner_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  route_points jsonb NOT NULL DEFAULT '[]',
  route_type varchar(20) NOT NULL DEFAULT 'one-way',
  -- Rośnie przy każdym zapisie, żeby dwie osoby nie nadpisały sobie trasy.
  route_version integer NOT NULL DEFAULT 0,
  route_updated_by integer REFERENCES public.users(id) ON DELETE SET NULL,
  route_updated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hiking_group_members (
  group_id integer NOT NULL REFERENCES public.hiking_groups(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  last_read_message_id integer NOT NULL DEFAULT 0,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, user_id)
);
CREATE INDEX IF NOT EXISTS hiking_group_members_user_id_idx
  ON public.hiking_group_members (user_id);

CREATE TABLE IF NOT EXISTS public.hiking_group_messages (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_id integer NOT NULL REFERENCES public.hiking_groups(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS hiking_group_messages_group_id_idx
  ON public.hiking_group_messages (group_id, id);

CREATE TABLE IF NOT EXISTS public.hiking_group_tasks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_id integer NOT NULL REFERENCES public.hiking_groups(id) ON DELETE CASCADE,
  content varchar(300) NOT NULL,
  done boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS hiking_group_tasks_group_id_idx
  ON public.hiking_group_tasks (group_id, id);
