import { NextFunction, Request, Response } from "express";
import { AuthUser, Err } from "../Types";
import { resolveUser } from "./session";

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser | undefined;
  }
}

/** Wymaga zalogowania. */
export async function verifyUser(
  req: Request<any>,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await resolveUser(req, res);
    if (!user) throw new Err("Authentication required", 401);
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/** Rozpoznaje zalogowanego, ale przepuszcza też gościa. */
export async function optionalUser(
  req: Request<any>,
  res: Response,
  next: NextFunction,
) {
  try {
    req.user = (await resolveUser(req, res)) ?? undefined;
    next();
  } catch (error) {
    next(error);
  }
}

/** Zalogowany użytkownik. Do użycia za `verifyUser`. */
export function currentUser(req: Request<any>): AuthUser {
  if (!req.user) throw new Err("Authentication required", 401);
  return req.user;
}

export function isOwnerOrAdmin(
  user: AuthUser | undefined,
  ownerId: number | null | undefined,
) {
  if (!user) return false;
  return user.role === "admin" || user.id === ownerId;
}

export function assertOwnerOrAdmin(
  user: AuthUser,
  ownerId: number | null | undefined,
) {
  if (!isOwnerOrAdmin(user, ownerId)) throw new Err("Forbidden", 403);
}

/** Id użytkownika w adresie musi być id zalogowanego (albo to admin). */
export function requireSelf(param: string) {
  return (req: Request<any>, _res: Response, next: NextFunction) => {
    const ok = isOwnerOrAdmin(req.user, Number(req.params[param]));
    next(ok ? undefined : new Err("Forbidden", 403));
  };
}

export function requireAdmin(
  req: Request<any>,
  _res: Response,
  next: NextFunction,
) {
  next(req.user?.role === "admin" ? undefined : new Err("Forbidden", 403));
}

/** Sprawdza, czy użytkownik ma odpowiednią rolę. */
export function requireRole(userRole: string, requiredRole: string | string[]) {
  if (!requiredRole) return;

  const allowed = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  if (!allowed.includes(userRole)) throw new Err("Forbidden", 403);
}
