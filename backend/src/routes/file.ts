import express, { NextFunction, Request, Response } from "express";
const router = express.Router();
import multer from "multer";
import { verifyUser } from "../middlewares/verifyUser";
import fs from "fs";
import path from "path";
import { Err } from "../Types";
import { isSafeFilename } from "../utils/safeFilename";

const FILES_DIR = process.env["FILES_DIR"] || path.join(__dirname, "../files");
const PROFILES_DIR = path.join(FILES_DIR, "profiles");
const PEAKS_DIR = path.join(FILES_DIR, "peaks");
const TRAILS_DIR = path.join(FILES_DIR, "trails");

if (!fs.existsSync(FILES_DIR)) {
  fs.mkdirSync(FILES_DIR, { recursive: true });
}
if (!fs.existsSync(PROFILES_DIR)) {
  fs.mkdirSync(PROFILES_DIR, { recursive: true });
}
if (!fs.existsSync(PEAKS_DIR)) {
  fs.mkdirSync(PEAKS_DIR, { recursive: true });
}
if (!fs.existsSync(TRAILS_DIR)) {
  fs.mkdirSync(TRAILS_DIR, { recursive: true });
}

// Rozszerzenie wynika z typu pliku, a nie z nazwy podanej przez klienta.
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
  "image/heif": ".heif",
};
const MAX_FILE_SIZE_MB = 20;

const upload = multer({
  storage: multer.diskStorage({
    destination: function (req, _file, cb) {
      const uploadType = (req as any).uploadType as string;
      let destinationDir = FILES_DIR;

      if (uploadType === "profile") {
        destinationDir = PROFILES_DIR;
      } else if (uploadType === "peaks") {
        destinationDir = PEAKS_DIR;
      } else if (uploadType === "trails") {
        destinationDir = TRAILS_DIR;
      }

      cb(null, destinationDir);
    },
    filename: function (_req, file, cb) {
      const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueName + ALLOWED_IMAGE_TYPES[file.mimetype]);
    },
  }),
  fileFilter: function (_req, file, cb) {
    if (Object.hasOwn(ALLOWED_IMAGE_TYPES, file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Err("Only JPG, PNG, WEBP and HEIC images are allowed", 400) as any);
    }
  },
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
});

function sendImage(
  res: Response,
  dir: string,
  filename: string,
  notFoundMessage: string,
) {
  if (!isSafeFilename(filename) || !fs.existsSync(path.join(dir, filename))) {
    res.status(404).json({ message: notFoundMessage });
    return;
  }
  res.set("X-Content-Type-Options", "nosniff");
  res.sendFile(filename, { root: path.resolve(dir) });
}

/**
 * @openapi
 * /files/{file}:
 *   get:
 *     tags:
 *       - Files
 *     summary: Get a file by filename
 *     parameters:
 *       - name: file
 *         in: path
 *         required: true
 *         description: Filename of the file
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully fetched file
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: File not found
 *       500:
 *         description: Internal server error
 */

router.get("/:file", async function (req, res, next) {
  try {
    sendImage(res, PROFILES_DIR, req.params.file, "File not found");
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /files/upload:
 *   post:
 *     tags:
 *       - Files
 *     summary: Upload a file
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Successfully uploaded file
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 file:
 *                   type: object
 *                   properties:
 *                     fieldname:
 *                       type: string
 *                     originalname:
 *                       type: string
 *                     encoding:
 *                       type: string
 *                     mimetype:
 *                       type: string
 *                     destination:
 *                       type: string
 *                     filename:
 *                       type: string
 *                     path:
 *                       type: string
 *                     size:
 *                       type: integer
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */

router.post(
  "/uploadProfile",
  verifyUser,
  (req, _res, next) => {
    (req as any).uploadType = "profile";
    next();
  },
  upload.single("file"),
  (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ message: "No file uploaded" });
        return;
      }
      res.status(200).json({ file: req.file });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * @openapi
 * /files/upload/peaks:
 *   post:
 *     tags:
 *       - Files
 *     summary: Upload a peak image
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *           responses:
 *             200:
 *               description: Successfully uploaded peak image
 *             400:
 *               description: Bad request
 *             500:
 *               description: Internal server error
 */

router.post(
  "/upload/peaks",
  verifyUser,
  (req, _res, next) => {
    (req as any).uploadType = "peaks";
    next();
  },
  upload.single("file"),
  (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ message: "No file uploaded" });
        return;
      }

      res.status(200).json({
        file: req.file,
        message: "Peak image uploaded successfully.",
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * @openapi
 * /files/peaks/{file}:
 *   get:
 *     tags:
 *       - Files
 *     summary: Get a peak image by filename
 *     parameters:
 *       - name: file
 *         in: path
 *         required: true
 *         description: Filename of the peak image
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully fetched peak image
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Peak image not found
 *       500:
 *         description: Internal server error
 */
router.get("/peaks/:file", async function (req, res, next) {
  try {
    sendImage(res, PEAKS_DIR, req.params.file, "Peak image not found");
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /files/upload/trails:
 *   post:
 *     tags:
 *       - Files
 *     summary: Upload a trail image
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Successfully uploaded trail image
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post(
  "/upload/trails",
  verifyUser,
  (req, _res, next) => {
    (req as any).uploadType = "trails";
    next();
  },
  upload.single("file"),
  (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ message: "No file uploaded" });
        return;
      }

      res.status(200).json({
        file: req.file,
        message: "Trail image uploaded successfully.",
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * @openapi
 * /files/trails/{file}:
 *   get:
 *     tags:
 *       - Files
 *     summary: Get a trail image by filename
 *     parameters:
 *       - name: file
 *         in: path
 *         required: true
 *         description: Filename of the trail image
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully fetched trail image
 *       404:
 *         description: Trail image not found
 *       500:
 *         description: Internal server error
 */
router.get("/trails/:file", async function (req, res, next) {
  try {
    sendImage(res, TRAILS_DIR, req.params.file, "Trail image not found");
  } catch (err) {
    next(err);
  }
});

// Błędy uploadu to błąd klienta, a nie awaria serwera.
router.use((err: any, _req: Request, _res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    const tooLarge = err.code === "LIMIT_FILE_SIZE";
    next(
      new Err(
        tooLarge
          ? `File is too large (max ${MAX_FILE_SIZE_MB} MB)`
          : err.message,
        tooLarge ? 413 : 400,
      ),
    );
    return;
  }
  next(err);
});

export default router;
