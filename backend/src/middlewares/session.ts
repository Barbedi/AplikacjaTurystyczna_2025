import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import db from "../db";
import { AuthUser, Err } from "../Types";

const ACCESS_TOKEN_SECONDS = 15 * 60;
const REFRESH_TOKEN_SECONDS = 7 * 24 * 60 * 60;

function verifyToken(token: unknown, secretName: string): AuthUser | null {
  if (typeof token !== "string" || !token) return null;
  try {
    const payload = jwt.verify(token, process.env[secretName] as string, {
      algorithms: ["HS256"],
    }) as AuthUser;
    return Number.isInteger(payload.id) ? payload : null;
  } catch {
    return null;
  }
}

function cookieOptions(seconds: number) {
  const isProd = process.env["NODE_ENV"] === "production";
  return {
    httpOnly: true,
    sameSite: isProd ? ("none" as const) : ("lax" as const),
    secure: isProd,
    maxAge: seconds * 1000,
  };
}

function issueAccessToken(res: Response, { id, email, role }: AuthUser) {
  const token = jwt.sign(
    { id, email, role },
    process.env["SECRET_TOKEN"] as string,
    { expiresIn: ACCESS_TOKEN_SECONDS },
  );
  res.cookie("jwt", token, cookieOptions(ACCESS_TOKEN_SECONDS));
  return token;
}

/** Wystawia oba tokeny po zalogowaniu. */
export function startSession(res: Response, user: AuthUser) {
  const token = issueAccessToken(res, user);
  const { id, email, role } = user;
  const refreshToken = jwt.sign(
    { id, email, role },
    process.env["REFRESH_SECRET_TOKEN"] as string,
    { expiresIn: REFRESH_TOKEN_SECONDS },
  );
  res.cookie("refreshJwt", refreshToken, cookieOptions(REFRESH_TOKEN_SECONDS));
  return { token, refreshToken };
}

function refreshCandidates(req: Request): unknown[] {
  return [
    req.body?.refreshToken,
    req.headers["x-refresh-token"],
    req.cookies?.["refreshJwt"],
  ].filter(Boolean);
}

/** Odnawia sesję. Konto i rola są czytane z bazy, bo mogły się zmienić. */
async function refreshSession(req: Request, res: Response) {
  for (const candidate of refreshCandidates(req)) {
    const payload = verifyToken(candidate, "REFRESH_SECRET_TOKEN");
    if (!payload) continue;

    const result = await db.query(
      "SELECT id, email, role FROM users WHERE id = $1",
      [payload.id],
    );
    const user = result.rows[0] as AuthUser | undefined;
    if (user) return { user, token: issueAccessToken(res, user) };
  }
  return null;
}

/**
 * Rozpoznaje użytkownika po nagłówku Authorization (mobilka) lub ciasteczku
 * (web). Gdy token wygasł, a refresh token jest ważny, odnawia sesję w tle.
 */
export async function resolveUser(
  req: Request,
  res: Response,
): Promise<AuthUser | null> {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  return (
    verifyToken(bearer, "SECRET_TOKEN") ??
    verifyToken(req.cookies?.["jwt"], "SECRET_TOKEN") ??
    (await refreshSession(req, res))?.user ??
    null
  );
}

/** POST /authenticate/refresh oraz /refresh (ten adres woła mobilka). */
export async function refreshHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (refreshCandidates(req).length === 0) {
      throw new Err("No refresh token provided", 401);
    }
    const session = await refreshSession(req, res);
    if (!session) throw new Err("Invalid refresh token", 403);

    // Web dostaje token tylko w ciasteczku httpOnly.
    const isMobile =
      req.body?.refreshToken ||
      req.body?.mobile ||
      req.headers["user-agent"]?.includes("okhttp");
    res.status(200).json({
      auth: true,
      user: session.user,
      ...(isMobile && { token: session.token }),
      message: "Token refreshed successfully",
    });
  } catch (error) {
    next(error);
  }
}
