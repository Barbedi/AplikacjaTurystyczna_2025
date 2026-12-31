import { positiveInt } from "../validation";
import express from "express";
const router = express.Router();
import logs from "../services/logs";
import { requireSelf, verifyUser } from "../middlewares/verifyUser";

router.get("/:userId", verifyUser, requireSelf("userId"), async (req, res, next) => {
  const userId = parseInt(req.params.userId, 10);
  const { page, limit } = req.query;
  const parsedPage = positiveInt(page, undefined);
  const parsedLimit = positiveInt(limit, undefined, 200);
  try {
    const result = await logs.getUserActivities(
      userId,
      parsedPage,
      parsedLimit,
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
