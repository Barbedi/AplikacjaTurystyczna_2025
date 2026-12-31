import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Err } from "../Types";

declare module "express-serve-static-core" {
  interface Request {
    response?: {
      auth: boolean;
      user: { id: number; email: string; role: string };
      message: string;
    };
  }
}

export function refreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    // 🧠 Szukamy refresh tokena w 3 miejscach:
    const refreshJwt =
      req.cookies?.["refreshJwt"] ||
      req.body?.refreshToken ||
      req.headers["x-refresh-token"];

    if (!refreshJwt) {
      throw new Err("No refresh token provided", 401);
    }

    jwt.verify(
      refreshJwt as string,
      process.env["REFRESH_SECRET_TOKEN"] as string,
      (err, user) => {
        if (err) {
          return next(new Err("Invalid refresh token", 403));
        }

        const tokenUser = user as { id: number; email: string; role: string };

        const newAccessToken = jwt.sign(
          { id: tokenUser.id, email: tokenUser.email, role: tokenUser.role },
          process.env["SECRET_TOKEN"] as string,
          { expiresIn: 86400 } // 24h
        );

        const isProd = process.env["NODE_ENV"] === "production";

        // 🍪 Odśwież cookie dla weba
        res.cookie("jwt", newAccessToken, {
          httpOnly: true,
          sameSite: isProd ? "none" : "lax",
          secure: isProd,
          expires: new Date(Date.now() + 86400 * 1000),
        });

        // 📱 Jeśli to mobilka – zwróć token w JSON-ie
        if (req.headers["user-agent"]?.includes("okhttp") || req.body?.mobile) {
          return res.status(200).json({
            auth: true,
            token: newAccessToken,
            message: "Token refreshed (mobile)",
          });
        }

        // 🌐 Web – ustaw dane w req
        req.response = {
          auth: true,
          user: tokenUser,
          message: "Token refreshed successfully",
        };

        req.user = tokenUser;
        next();
      }
    );
  } catch (error) {
    console.error("Błąd w refreshToken:", error);
    next(error);
  }
}
