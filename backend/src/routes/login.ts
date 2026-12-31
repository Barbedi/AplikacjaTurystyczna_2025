import express from "express";
const router = express.Router();
import loginService from "../services/login";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { startSession } from "../middlewares/session";
import { loginSchema, parseBody } from "../validation";

// Liczą się tylko nieudane próby, osobno dla każdego adresu e-mail.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip ?? "")}|${String(req.body?.email ?? "").trim().toLowerCase()}`,
  message: { message: "Too many login attempts, try again in 15 minutes" },
});

/**
 * @openapi
 * /login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: User login
 *     description: Autoryzuje użytkownika za pomocą adresu e-mail i hasła, generując tokeny JWT.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Użytkownik został pomyślnie zalogowany. Zwraca dane użytkownika i status autoryzacji.
 *       401:
 *         description: Nieprawidłowy e-mail lub hasło.
 *       404:
 *         description: Użytkownik nie został znaleziony.
 *       400:
 *         description: Nieprawidłowe dane wejściowe (np. brak e-maila lub hasła).
 *       500:
 *         description: Błąd serwera.
 */

router.post("/", loginLimiter, async function (req, res, next) {
  try {
    const { email, password } = parseBody(loginSchema, req.body);
    const {
      id: userId,
      email: userEmail,
      userRole,
    } = await loginService.fetchClient(email, password);

    const { token, refreshToken } = startSession(res, {
      id: userId,
      email: userEmail,
      role: userRole,
    });

    res.set({
      Authorization: `Bearer ${token}`,
      "Refresh-Token": `Bearer ${refreshToken}`,
    });

    res.status(200).json({
      auth: true,
      token,          
      refreshToken,   
      user: {
        id: userId,
        email: userEmail,
        role: userRole,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

