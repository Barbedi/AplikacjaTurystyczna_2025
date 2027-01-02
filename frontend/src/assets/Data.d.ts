// ===================== USERS =====================
export interface Users {
  id?: number;
  email: string;
  name: string;
  level_of_experience?: string;
  fitness_level?: string;
  created_at?: string;
  role?: string;
  profile_image?: string;
}

export type NewUser = Users & { password: string };

/** Zalogowany użytkownik: profil i rola. */
export type CurrentUser = Users & { id: number };

export interface User_Activities {
  id: number;
  user_id: number;
  action_type: string;
  target_id: number;
  target_name: string;
  created_at: string;
}

// ===================== TRAILS =====================
export interface Trails {
  id: number;
  name: string;
  description: string;
  difficulty: string;
  length_km: number;
  elevation_gain: number;
  region: string;
  route_type: "one-way" | "loop" | "back-and-forth";
  geometry: {
    type: string;
    coordinates: number[][];
  };
  created_by: string;
  created_at: string;
  points?: TrailPoint[];
  photos?: Photo[];
  duration_minutes: number;
  is_public?: boolean;
  submitted_at?: string | null;
  rejection_reason?: string | null;
  features?: Feature[];
  main_photo?: string;
}

export interface PendingTrail {
  id: number;
  name: string;
  description: string | null;
  region: string | null;
  difficulty: string | null;
  length_km: number;
  submitted_at: string;
  author_name: string | null;
}

export type NewTrail = Omit<Trails, "id" | "created_at" | "points" | "photos">;

export interface TrailPoint {
  id: number;
  trail_id: number;
  lat: number;
  lng: number;
  name?: string;
  point_order: number;
}

export interface FavoriteTrails {
  user_id: number;
  trail_id: number;
  added_at: string;
}

export interface Photo {
  id: number;
  trail_id: number;
  image_name: string;
  created_at: string;
}

export interface ExtendedTrail extends Trails {
  photos?: Photo[];
}

// ===================== COMMUNITY TRAILS & COMMENTS =====================
/** Wątek społeczności: treść, trasa albo jedno i drugie. */
export interface Thread {
  shared_id: number;
  shared_description: string | null;
  created_at: string;
  trail_id: number | null;
  trail_name: string | null;
  user_id: number;
  user_name: string;
  user_profile_image?: string | null;
  like_count: number;
  comment_count: number;
  liked_by_user: boolean;
}

export interface CommentShared {
  id: number;
  shared_trail_id: number;
  user_id: number;
  content: string;
  /** Główny komentarz, pod którym jest ta odpowiedź. */
  parent_id: number | null;
  created_at: string;
  user: {
    id: number;
    name: string;
    profile_image?: string | null;
  };
  like_count: number;
  liked_by_user: boolean;
}

/** Co ktoś zrobił w wątku albo z komentarzem użytkownika. */
export interface Notification {
  type: "comment" | "reply" | "thread_like" | "comment_like";
  thread_id: number;
  comment_id: number | null;
  /** Początek komentarza albo nazwa wątku. */
  text: string;
  created_at: string;
  unread: boolean;
  user: {
    id: number;
    name: string;
    profile_image?: string | null;
  };
}

export interface Notifications {
  data: Notification[];
  unread: number;
}

// ===================== GROUPS =====================
export interface GroupListItem {
  id: number;
  name: string;
  owner_id: number;
  member_count: number;
  unread: number;
}

export interface GroupMember {
  id: number;
  name: string;
  profile_image?: string | null;
}

export interface GroupMessage {
  id: number;
  content: string;
  created_at: string;
  user: GroupMember;
}

export interface GroupTask {
  id: number;
  content: string;
  done: boolean;
}

export interface Group {
  id: number;
  name: string;
  code: string;
  owner_id: number;
  route_points: RoutePoint[];
  route_type: RouteType;
  /** Odsyłana przy zapisie, żeby nie nadpisać cudzej zmiany. */
  route_version: number;
  route_updated_at: string | null;
  route_updated_by: string | null;
  members: GroupMember[];
  /** Najnowsze wiadomości, od najstarszej. */
  messages: GroupMessage[];
  message_count: number;
  tasks: GroupTask[];
}

// ===================== PEAKS =====================
export interface Peaks {
  id: number;
  name: string;
  elevation: number;
  region: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface PeakCollection {
  id: number;
  name: string;
  description: string;
}

export interface UserPeak {
  peak_id: number;
  peak_name: string;
  peak_elevation: number;
  times_visited: number;
  last_visited: string;
  description?: string;
  photo_url?: string;
  verified?: boolean;
}

export interface UserPeakDetails extends Peaks {
  visited_at: string;
  photo_url?: string | null;
  verified?: boolean;
  distance_from_peak?: number | null;
}

export interface Feature {
  id: number;
  name: string;
  weight: number;
}

// ===================== SHELTERS =====================
export interface Shelters {
  id: number;
  name: string;
  description?: string;
  latitude: number;
  longitude: number;
  altitude: number;
  photo?: string;
  mountain_range: string;
}
// ===================== REVIEWS =====================
export interface Review {
  id?: number;
  user_id: number;
  user_name?: string;
  trail_id?: number;
  peak_id?: number;
  rating?: number;
  comment: string;
  created_at?: string;
  peak_name?: string;
  trail_name?: string;
}
// ===================== Statistics ======================
export interface Statistics {
  crowns: {
    kgp: {
      visited: number;
      all: number;
      percent: number;
    };
    kbs: {
      visited: number;
      all: number;
      percent: number;
    };
  };
  longestTrail: {
    name: string;
    length_km: number;
  } | null;
  highestPeak: {
    name: string;
    elevation: number;
  } | null;
  lastPeak: {
    name: string;
    created_at: string;
  } | null;
  allUserPeaks: number;
  allUserTrails: number;
  allUserTrailsShared: number;
}

// ===================== ROUTES =====================
export interface RoutePoint {
  coordinates: [number, number];
  name?: string;
  type?: "peak" | "shelter" | "custom";
  id?: number;
}

export interface RouteInfo {
  name: string;
  type: "one-way" | "loop" | "back-and-forth";
  points: RoutePoint[];
  description?: string;
}

export interface RouteTrail {
  type: string;
  features: {
    type: string;
    geometry: {
      type: string;
      coordinates: [number, number, number][] | number[][][];
    };
    properties: {
      id?: string;
      distance: number;
      nodes?: number;
      summary?: {
        distance: number;
        duration: number;
      };
      segments?: unknown[];
      elevation?: number[];
    };
  }[];
}

// ===================== WEATHER =====================
export interface CurrentWeather {
  name: string;
  dt: number;
  main: {
    temp: number;
    humidity: number;
  };
  weather: {
    description: string;
    icon: string;
  }[];
  sys: {
    sunset: number;
    sunrise: number;
  };
  wind: {
    speed: number;
  };
}

export interface ForecastItem {
  dt: number;
  dt_txt: string;
  main: {
    temp: number;
  };
  weather: {
    main: string;
    icon: string;
    description: string;
  }[];
}

// ===================== PAGINATION =====================
export interface TrailsResponse {
  data: Trails[];
  message: string;
  totalPages: number;
  page: number;
  limit: number;
}

interface PageData {
  page: number;
  pages: number;
}

// ===================== FILTERS & SORT =====================
interface Filter {
  by: string;
  operator?: string;
  value: string | string[];
}

interface Sort {
  by: string[];
  order?: string;
}

// ===================== ERROR =====================
interface Err extends Error {
  response: {
    status: number;
    data: {
      message: string;
    };
  };
}

export type RouteType = "one-way" | "loop" | "back-and-forth";

export type Region = "Tatry" | "Beskid Sądecki";
