import { z } from "zod";
import { Err } from "./Types";
import { isSafeFilename } from "./utils/safeFilename";

z.config(z.locales.pl());

/** Zwraca sprawdzone dane bez nieznanych pól albo rzuca błąd 400. */
export function parseBody<T extends z.ZodType>(
  schema: T,
  body: unknown,
): z.infer<T> {
  const result = schema.safeParse(body ?? {});
  if (result.success) return result.data;
  const message = result.error.issues
    .slice(0, 3)
    .map(({ path, message }) =>
      path.length ? `${path.join(".")}: ${message}` : message,
    )
    .join("; ");
  throw new Err(message, 400);
}

/** Numer strony lub limit z adresu. */
export function positiveInt<T extends number | undefined>(
  value: unknown,
  fallback: T,
  max = Number.MAX_SAFE_INTEGER,
): number | T {
  if (value === undefined || value === "") return fallback;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Err("Invalid page or limit", 400);
  }
  return Math.min(number, max);
}

const MAX_DB_INT = 2_147_483_647;
const id = z.coerce.number().int().positive().max(MAX_DB_INT);
const roundedInt = (min: number, max: number) =>
  z.coerce.number().min(min).max(max).transform(Math.round);
const latitude = z.coerce.number().min(-90).max(90);
const longitude = z.coerce.number().min(-180).max(180);
const requiredText = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max).nullish();
const filename = z
  .string()
  .refine(isSafeFilename, "nieprawidłowa nazwa pliku");
const optionalFilename = filename.or(z.literal("")).nullish();

// Konta
const email = z.string().trim().pipe(z.email()).pipe(z.string().max(255));
const profileFields = {
  name: requiredText(100),
  level_of_experience: optionalText(50),
  fitness_level: optionalText(50),
};
export const registerSchema = z.object({
  ...profileFields,
  email,
  // bcrypt bierze pod uwagę tylko pierwsze 72 bajty.
  password: z
    .string()
    .min(8, "hasło musi mieć co najmniej 8 znaków")
    .refine((value) => Buffer.byteLength(value) <= 72, "hasło jest za długie"),
});
export const loginSchema = z.object({
  email: requiredText(255),
  password: z.string().min(1).max(1000),
});
export const profileSchema = z.object({ ...profileFields, email });
export const profileImageSchema = z.object({ img: filename });

// Trasy
const routeType = z.enum(["one-way", "loop", "back-and-forth"]);
const lineString = z.object({
  type: z.literal("LineString"),
  coordinates: z
    .array(
      z
        .tuple([longitude, latitude])
        .rest(z.number())
        // Baza wymaga wysokości przy każdym punkcie.
        .transform(([lng, lat, height]) => [lng, lat, height ?? 0]),
    )
    .min(2)
    .max(50_000),
});
const trailPoints = z
  .array(
    z.object({
      coordinates: z.tuple([latitude, longitude]).rest(z.number()),
      name: optionalText(255),
    }),
  )
  .max(200);
const trailFields = {
  description: optionalText(5000),
  difficulty: optionalText(50),
  length_km: z.coerce.number().min(0).max(999),
  elevation_gain: roundedInt(-10_000, 100_000).nullish(),
  region: optionalText(100),
  duration_minutes: roundedInt(0, 100_000).nullish(),
};
export const createTrailSchema = z.object({
  ...trailFields,
  name: requiredText(255),
  route_type: routeType.default("one-way"),
  geometry: lineString,
  points: trailPoints.nullish(),
});
export const updateTrailSchema = z.object({
  ...trailFields,
  name: requiredText(255).nullish(),
  length_km: trailFields.length_km.nullish(),
  route_type: routeType.nullish(),
  geometry: lineString.nullish(),
  points: trailPoints.nullish(),
});
export const trailPhotosSchema = z
  .array(
    z.object({
      image_name: filename,
      created_at: z.coerce.date().default(() => new Date()),
    }),
  )
  .min(1)
  .max(3);
export const trailFeaturesSchema = z.object({
  featureIds: z.array(id).max(50),
});
export const publicationDecisionSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject"), reason: requiredText(500) }),
]);
export const routingSchema = z.object({
  points: z
    .array(z.object({ lat: latitude, lng: longitude }))
    .min(2)
    .max(50),
  routeType: routeType.nullish().transform((value) => value ?? "one-way"),
});

// Szczyty
export const peakSchema = z.object({
  name: requiredText(100),
  elevation: roundedInt(1, 9000),
  region: optionalText(100),
  latitude,
  longitude,
});
export const conqueredPeakSchema = z.object({
  description: optionalText(2000),
  photo_url: optionalFilename,
});
export const peakPhotoSchema = z.object({ photoUrl: filename });
export const verifyPhotoSchema = z.object({ filename, peak_id: id });

// Społeczność
export const reviewSchema = z
  .object({
    trail_id: id.nullish(),
    peak_id: id.nullish(),
    rating: z.coerce.number().int().min(1).max(5),
    comment: requiredText(2000),
  })
  .refine(
    (review) => !review.trail_id !== !review.peak_id,
    "podaj trasę albo szczyt",
  );
/** Wątek: trasa, treść albo jedno i drugie. */
export const shareTrailSchema = z
  .object({ trailId: id.nullish(), description: optionalText(2000) })
  .refine(({ trailId, description }) => trailId || description, {
    message: "napisz coś albo dołącz trasę",
  });
export const favouriteTrailSchema = z.object({ trail_id: id });
export const commentSchema = z.object({
  shared_trail_id: id,
  content: requiredText(2000),
  parent_id: id.nullish(),
});

// Grupy
export const groupSchema = z.object({ name: requiredText(100) });
export const joinGroupSchema = z.object({
  // Kod bywa przepisywany małymi literami, z myślnikiem albo spacją.
  code: z
    .string()
    .max(50)
    .transform((value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
    .pipe(z.string().length(8, "kod ma 8 znaków")),
});
export const groupRouteSchema = z.object({
  points: z
    .array(
      z.object({
        coordinates: z.tuple([latitude, longitude]),
        name: optionalText(255),
        type: z.enum(["peak", "shelter", "custom"]).nullish(),
      }),
    )
    .max(50),
  route_type: routeType,
  version: z.number().int().min(0).max(MAX_DB_INT),
});
export const groupMessageSchema = z.object({ content: requiredText(2000) });
export const groupReadSchema = z.object({ message_id: id });
export const groupTaskSchema = z.object({ content: requiredText(300) });
export const groupTaskDoneSchema = z.object({ done: z.boolean() });

// Nagrania GPS
const gpsPoint = z.object({
  lat: latitude,
  lon: longitude,
  altitude: z.number().nullish(),
  ts: z.number().min(0).max(1e14).transform(Math.round),
});
export const recordingSchema = z.object({ name: optionalText(255) });
export const gpsPointSchema = gpsPoint;
export const gpsPointsSchema = z.object({
  points: z.array(gpsPoint).min(1).max(50_000),
});
