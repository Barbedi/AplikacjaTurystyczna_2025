import express from "express";
const router = express.Router();
import { currentUser, verifyUser } from "../middlewares/verifyUser";
import notificationsService from "../services/notifications";

router.get("/", verifyUser, async (req, res, next) => {
  try {
    res.json(await notificationsService.getNotifications(currentUser(req).id));
  } catch (error) {
    next(error);
  }
});

router.post("/seen", verifyUser, async (req, res, next) => {
  try {
    await notificationsService.markSeen(currentUser(req).id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
