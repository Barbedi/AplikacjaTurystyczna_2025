import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUI from "swagger-ui-express";
import swaggerSpec from "./swagger";
import register from "./routes/register";
import login from "./routes/login";
import authenticate from "./routes/authenticate";
import logout from "./routes/logout";
import { errorHandler } from "./middlewares/errorHandler";
import { refreshHandler } from "./middlewares/session";
import user from "./routes/user";
import file from "./routes/file";
import shelters from "./routes/shelters";
import peaks from "./routes/peaks";
import userpeaks from "./routes/userpeaks";
import trails from "./routes/trails";
import favouriteTrails from "./routes/favouriteTrails";
import communityTrailsRouter from "./routes/communitytrails";
import likeTrail from "./routes/likeTrail";
import commentShared from "./routes/commentShared";
import reviewsRouter from "./routes/review";
import logs from "./routes/logs";
import notifications from "./routes/notifications";
import groups from "./routes/groups";
import statistics from "./routes/statistics";
import routing from "./routes/routing";
import FeaturesList from "./routes/FeaturesList";
import tracking from "./routes/tracking";
import routesRecording from "./routes/routesRecording";

const app = express();
const corsOptions = {
  credentials: true,
  origin: ["http://localhost:3000", "http://158.180.33.62:3000"],
};

app.use(cors(corsOptions));
// Trasa z wieloma punktami przekracza domyślne 100 KB.
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "Witaj na HikeUP" });
});
app.use("/register", register);
app.use("/login", login);
app.use("/authenticate", authenticate);
app.use("/logout", logout);
app.post("/refresh", refreshHandler); // adres używany przez aplikację mobilną
app.use("/users", user);
app.use("/files", file);
app.use("/shelters", shelters);
app.use("/peaks", peaks);
app.use("/user-peaks", userpeaks);
app.use("/trails", trails);
app.use("/favourite-trails", favouriteTrails);
app.use("/community-trails", communityTrailsRouter);
app.use("/like-trail", likeTrail);
app.use("/comment-shared", commentShared);
app.use("/reviews", reviewsRouter);
app.use("/user-activities", logs);
app.use("/notifications", notifications);
app.use("/groups", groups);
app.use("/statistics", statistics);
app.use("/routing", routing);
app.use("/features-list", FeaturesList);
app.use("/tracking", tracking);
app.use("/gps", routesRecording);

// Obsługa nieznalezionych endpointów
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Endpoint not found" });
});

// Obsługa błędów serwera
app.use(errorHandler);

export default app;
