-- Stan bazy z grudnia 2026. Uruchamia się tylko na pustej bazie;
-- istniejąca baza dostaje tę migrację jako już wykonaną.
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE FUNCTION public.log_comment_activity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO user_activities (
    user_id,
    action_type,
    target_id,
    target_name,
    created_at
  )
  VALUES (
    NEW.user_id,
    'comment',
    NEW.shared_trail_id,
    (
      SELECT t.name
      FROM shared_trails s
      JOIN trails t ON s.trail_id = t.id
      WHERE s.id = NEW.shared_trail_id
    ),
    NOW()
  );
  RETURN NEW;
  END;$$;
CREATE FUNCTION public.log_favorite_activity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO user_activities (
    user_id,
    action_type,
    target_id,
    target_name,
    created_at
  )
  VALUES (
    NEW.user_id,
    'favorite',
    NEW.trail_id,
    (SELECT name FROM trails WHERE id = NEW.trail_id),
    NOW()
  );
  RETURN NEW;
END;
$$;
CREATE FUNCTION public.log_like_activity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$BEGIN
  INSERT INTO user_activities (
    user_id,
    action_type,
    target_id,
    target_name,
    created_at
  )
  VALUES (
    NEW.user_id,
    'like',
    NEW.shared_trail_id,
    (
      SELECT t.name
      FROM shared_trails s
      JOIN trails t ON s.trail_id = t.id
      WHERE s.id = NEW.shared_trail_id
    ),
    NOW()
  );
  RETURN NEW;
END;
$$;
CREATE FUNCTION public.log_peaks_activity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO user_activities (
    user_id,
    action_type,
    target_id,
    target_name,
    created_at
  )
  VALUES (
    NEW.user_id,
    'peak',
    NEW.peak_id,
    (SELECT name FROM peaks WHERE id = NEW.peak_id),
    NOW()
  );
  RETURN NEW;
END;
$$;
CREATE FUNCTION public.log_shared_activity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO user_activities (
    user_id,
    action_type,
    target_id,
    target_name,
    created_at
  )
  VALUES (
    NEW.user_id,
    'share',
    NEW.id,  
    (
      SELECT t.name
      FROM trails t
      WHERE t.id = NEW.trail_id
    ),
    NOW()
  );
  RETURN NEW;
END;
$$;
CREATE FUNCTION public.log_trails_activity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO user_activities (
    user_id,
    action_type,
    target_id,
    target_name,
    created_at
  )
  VALUES (
    NEW.created_by,         
    'trail',                
    NEW.id,                 
    NEW.name,              
    NOW()
  );
  RETURN NEW;
END;
$$;
CREATE TABLE public.favorite_trails (
    user_id integer NOT NULL,
    trail_id integer NOT NULL,
    added_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE public.mountain_ranges (
    id integer NOT NULL,
    name character varying(100) NOT NULL
);
CREATE SEQUENCE public.mountain_ranges_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.mountain_ranges_id_seq OWNED BY public.mountain_ranges.id;
CREATE TABLE public.peak_collection_peaks (
    collection_id integer NOT NULL,
    peak_id integer NOT NULL
);
CREATE TABLE public.peak_collections (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text
);
CREATE SEQUENCE public.peak_collections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.peak_collections_id_seq OWNED BY public.peak_collections.id;
CREATE TABLE public.peaks (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    elevation integer,
    region character varying(100),
    latitude double precision NOT NULL,
    longitude double precision NOT NULL
);
CREATE SEQUENCE public.peaks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.peaks_id_seq OWNED BY public.peaks.id;
CREATE TABLE public.photos (
    id integer NOT NULL,
    trail_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    image_name text
);
CREATE SEQUENCE public.photos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.photos_id_seq OWNED BY public.photos.id;
CREATE TABLE public.reviews (
    id integer NOT NULL,
    user_id integer,
    trail_id integer,
    rating integer,
    comment text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    peak_id integer,
    CONSTRAINT only_one_reference CHECK ((((trail_id IS NOT NULL) AND (peak_id IS NULL)) OR ((trail_id IS NULL) AND (peak_id IS NOT NULL)))),
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);
CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;
CREATE TABLE public.route_points (
    id integer NOT NULL,
    route_id integer,
    ts bigint,
    altitude double precision,
    geom public.geometry(Point,4326)
);
CREATE SEQUENCE public.route_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.route_points_id_seq OWNED BY public.route_points.id;
CREATE TABLE public.routes (
    id integer NOT NULL,
    user_id integer,
    name text,
    distance double precision,
    elevation_gain double precision,
    elevation_loss double precision,
    created_at timestamp without time zone DEFAULT now(),
    finished_at timestamp without time zone
);
CREATE SEQUENCE public.routes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.routes_id_seq OWNED BY public.routes.id;
CREATE TABLE public.saved_trails (
    id integer NOT NULL,
    user_id integer,
    trail_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE SEQUENCE public.saved_trails_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.saved_trails_id_seq OWNED BY public.saved_trails.id;
CREATE TABLE public.shared_trail_comments (
    id integer NOT NULL,
    shared_trail_id integer NOT NULL,
    user_id integer NOT NULL,
    content text NOT NULL,
    parent_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE SEQUENCE public.shared_trail_comments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.shared_trail_comments_id_seq OWNED BY public.shared_trail_comments.id;
CREATE TABLE public.shared_trail_likes (
    id integer NOT NULL,
    user_id integer,
    shared_trail_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE SEQUENCE public.shared_trail_likes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.shared_trail_likes_id_seq OWNED BY public.shared_trail_likes.id;
CREATE TABLE public.shared_trails (
    id integer NOT NULL,
    user_id integer,
    trail_id integer,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE SEQUENCE public.shared_trails_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.shared_trails_id_seq OWNED BY public.shared_trails.id;
CREATE TABLE public.shelters (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    altitude integer,
    photo text,
    mountain_range_id integer
);
CREATE SEQUENCE public.shelters_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.shelters_id_seq OWNED BY public.shelters.id;
CREATE TABLE public.trail_features (
    id integer NOT NULL,
    name text NOT NULL,
    weight integer DEFAULT 1 NOT NULL
);
CREATE SEQUENCE public.trail_features_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.trail_features_id_seq OWNED BY public.trail_features.id;
CREATE TABLE public.trail_points (
    id integer NOT NULL,
    trail_id integer,
    lat double precision NOT NULL,
    lng double precision NOT NULL,
    name character varying(255),
    point_order integer
);
CREATE SEQUENCE public.trail_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.trail_points_id_seq OWNED BY public.trail_points.id;
CREATE TABLE public.trail_trail_features (
    trail_id integer NOT NULL,
    feature_id integer NOT NULL
);
CREATE TABLE public.trails (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    difficulty text,
    length_km numeric(5,2),
    elevation_gain integer,
    region character varying(100),
    geometry public.geometry(LineStringZ,4326),
    created_by integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    route_type character varying(50) DEFAULT 'one-way'::character varying,
    duration_minutes integer,
    is_public boolean DEFAULT false,
    main_photo character varying(255),
    CONSTRAINT route_type_check CHECK (((route_type)::text = ANY (ARRAY[('one-way'::character varying)::text, ('loop'::character varying)::text, ('back-and-forth'::character varying)::text])))
);
CREATE SEQUENCE public.trails_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.trails_id_seq OWNED BY public.trails.id;
CREATE TABLE public.user_activities (
    id integer NOT NULL,
    user_id integer NOT NULL,
    action_type character varying(50) NOT NULL,
    target_id integer NOT NULL,
    target_name character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);
CREATE SEQUENCE public.user_activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.user_activities_id_seq OWNED BY public.user_activities.id;
CREATE TABLE public.user_peaks (
    user_id integer NOT NULL,
    peak_id integer NOT NULL,
    visited_at date,
    photo_url text,
    id integer NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    verified boolean DEFAULT false,
    distance_from_peak integer
);
CREATE SEQUENCE public.user_peaks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.user_peaks_id_seq OWNED BY public.user_peaks.id;
CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    password text NOT NULL,
    name character varying(100),
    level_of_experience text,
    fitness_level text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    salt character varying(255),
    role character varying(50) DEFAULT 'client'::character varying NOT NULL,
    profile_image text
);
CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;
ALTER TABLE ONLY public.mountain_ranges ALTER COLUMN id SET DEFAULT nextval('public.mountain_ranges_id_seq'::regclass);
ALTER TABLE ONLY public.peak_collections ALTER COLUMN id SET DEFAULT nextval('public.peak_collections_id_seq'::regclass);
ALTER TABLE ONLY public.peaks ALTER COLUMN id SET DEFAULT nextval('public.peaks_id_seq'::regclass);
ALTER TABLE ONLY public.photos ALTER COLUMN id SET DEFAULT nextval('public.photos_id_seq'::regclass);
ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);
ALTER TABLE ONLY public.route_points ALTER COLUMN id SET DEFAULT nextval('public.route_points_id_seq'::regclass);
ALTER TABLE ONLY public.routes ALTER COLUMN id SET DEFAULT nextval('public.routes_id_seq'::regclass);
ALTER TABLE ONLY public.saved_trails ALTER COLUMN id SET DEFAULT nextval('public.saved_trails_id_seq'::regclass);
ALTER TABLE ONLY public.shared_trail_comments ALTER COLUMN id SET DEFAULT nextval('public.shared_trail_comments_id_seq'::regclass);
ALTER TABLE ONLY public.shared_trail_likes ALTER COLUMN id SET DEFAULT nextval('public.shared_trail_likes_id_seq'::regclass);
ALTER TABLE ONLY public.shared_trails ALTER COLUMN id SET DEFAULT nextval('public.shared_trails_id_seq'::regclass);
ALTER TABLE ONLY public.shelters ALTER COLUMN id SET DEFAULT nextval('public.shelters_id_seq'::regclass);
ALTER TABLE ONLY public.trail_features ALTER COLUMN id SET DEFAULT nextval('public.trail_features_id_seq'::regclass);
ALTER TABLE ONLY public.trail_points ALTER COLUMN id SET DEFAULT nextval('public.trail_points_id_seq'::regclass);
ALTER TABLE ONLY public.trails ALTER COLUMN id SET DEFAULT nextval('public.trails_id_seq'::regclass);
ALTER TABLE ONLY public.user_activities ALTER COLUMN id SET DEFAULT nextval('public.user_activities_id_seq'::regclass);
ALTER TABLE ONLY public.user_peaks ALTER COLUMN id SET DEFAULT nextval('public.user_peaks_id_seq'::regclass);
ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);
ALTER TABLE ONLY public.favorite_trails
    ADD CONSTRAINT favorite_trails_pkey PRIMARY KEY (user_id, trail_id);
ALTER TABLE ONLY public.mountain_ranges
    ADD CONSTRAINT mountain_ranges_name_key UNIQUE (name);
ALTER TABLE ONLY public.mountain_ranges
    ADD CONSTRAINT mountain_ranges_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.peak_collection_peaks
    ADD CONSTRAINT peak_collection_peaks_pkey PRIMARY KEY (collection_id, peak_id);
ALTER TABLE ONLY public.peak_collections
    ADD CONSTRAINT peak_collections_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.peaks
    ADD CONSTRAINT peaks_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.photos
    ADD CONSTRAINT photos_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.route_points
    ADD CONSTRAINT route_points_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.routes
    ADD CONSTRAINT routes_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.saved_trails
    ADD CONSTRAINT saved_trails_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.saved_trails
    ADD CONSTRAINT saved_trails_user_id_trail_id_key UNIQUE (user_id, trail_id);
ALTER TABLE ONLY public.shared_trail_comments
    ADD CONSTRAINT shared_trail_comments_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.shared_trail_likes
    ADD CONSTRAINT shared_trail_likes_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.shared_trail_likes
    ADD CONSTRAINT shared_trail_likes_user_id_shared_trail_id_key UNIQUE (user_id, shared_trail_id);
ALTER TABLE ONLY public.shared_trails
    ADD CONSTRAINT shared_trails_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.shared_trails
    ADD CONSTRAINT shared_trails_user_id_trail_id_key UNIQUE (user_id, trail_id);
ALTER TABLE ONLY public.shelters
    ADD CONSTRAINT shelters_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.trail_features
    ADD CONSTRAINT trail_features_name_key UNIQUE (name);
ALTER TABLE ONLY public.trail_features
    ADD CONSTRAINT trail_features_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.trail_points
    ADD CONSTRAINT trail_points_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.trail_trail_features
    ADD CONSTRAINT trail_trail_features_pkey PRIMARY KEY (trail_id, feature_id);
ALTER TABLE ONLY public.trails
    ADD CONSTRAINT trails_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.user_activities
    ADD CONSTRAINT user_activities_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.user_peaks
    ADD CONSTRAINT user_peaks_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);
ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);
CREATE INDEX route_points_geom_idx ON public.route_points USING gist (geom);
CREATE TRIGGER trg_comment_log AFTER INSERT ON public.shared_trail_comments FOR EACH ROW EXECUTE FUNCTION public.log_comment_activity();
CREATE TRIGGER trg_comment_log AFTER INSERT ON public.shared_trail_likes FOR EACH ROW EXECUTE FUNCTION public.log_comment_activity();
CREATE TRIGGER trg_favorite_log AFTER INSERT ON public.favorite_trails FOR EACH ROW EXECUTE FUNCTION public.log_favorite_activity();
CREATE TRIGGER trg_like_log AFTER INSERT ON public.shared_trail_likes FOR EACH ROW EXECUTE FUNCTION public.log_like_activity();
CREATE TRIGGER trg_peak_log AFTER INSERT ON public.user_peaks FOR EACH ROW EXECUTE FUNCTION public.log_peaks_activity();
CREATE TRIGGER trg_shared_log AFTER INSERT ON public.shared_trails FOR EACH ROW EXECUTE FUNCTION public.log_shared_activity();
CREATE TRIGGER trg_trails_log AFTER INSERT ON public.trails FOR EACH ROW EXECUTE FUNCTION public.log_trails_activity();
ALTER TABLE ONLY public.favorite_trails
    ADD CONSTRAINT favorite_trails_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.favorite_trails
    ADD CONSTRAINT favorite_trails_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.peak_collection_peaks
    ADD CONSTRAINT peak_collection_peaks_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.peak_collections(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.peak_collection_peaks
    ADD CONSTRAINT peak_collection_peaks_peak_id_fkey FOREIGN KEY (peak_id) REFERENCES public.peaks(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.photos
    ADD CONSTRAINT photos_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_peak_id_fkey FOREIGN KEY (peak_id) REFERENCES public.peaks(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.route_points
    ADD CONSTRAINT route_points_route_id_fkey FOREIGN KEY (route_id) REFERENCES public.routes(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.saved_trails
    ADD CONSTRAINT saved_trails_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.saved_trails
    ADD CONSTRAINT saved_trails_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trail_comments
    ADD CONSTRAINT shared_trail_comments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.shared_trail_comments(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trail_comments
    ADD CONSTRAINT shared_trail_comments_shared_trail_id_fkey FOREIGN KEY (shared_trail_id) REFERENCES public.shared_trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trail_comments
    ADD CONSTRAINT shared_trail_comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trail_likes
    ADD CONSTRAINT shared_trail_likes_shared_trail_id_fkey FOREIGN KEY (shared_trail_id) REFERENCES public.shared_trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trail_likes
    ADD CONSTRAINT shared_trail_likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trails
    ADD CONSTRAINT shared_trails_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shared_trails
    ADD CONSTRAINT shared_trails_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.shelters
    ADD CONSTRAINT shelters_mountain_range_id_fkey FOREIGN KEY (mountain_range_id) REFERENCES public.mountain_ranges(id);
ALTER TABLE ONLY public.trail_points
    ADD CONSTRAINT trail_points_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.trail_trail_features
    ADD CONSTRAINT trail_trail_features_feature_id_fkey FOREIGN KEY (feature_id) REFERENCES public.trail_features(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.trail_trail_features
    ADD CONSTRAINT trail_trail_features_trail_id_fkey FOREIGN KEY (trail_id) REFERENCES public.trails(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.trails
    ADD CONSTRAINT trails_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.user_peaks
    ADD CONSTRAINT user_peaks_peak_id_fkey FOREIGN KEY (peak_id) REFERENCES public.peaks(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.user_peaks
    ADD CONSTRAINT user_peaks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
