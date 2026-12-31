import { parseBody, positiveInt, reviewSchema } from "../validation";
import express from "express";
import reviewService from "../services/review";
import {
  currentUser,
  optionalUser,
  requireAdmin,
  requireSelf,
  verifyUser,
} from "../middlewares/verifyUser";
import { assertCanViewTrail, assertOwnsRecord } from "../services/access";

const router = express.Router();

router.get("/", verifyUser, requireAdmin, async (_, res, next) => {
  try {
    const reviews = await reviewService.getAllReviews();
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

router.get("/:userId", verifyUser, requireSelf("userId"), async (req, res, next) => {
  const userId = parseInt(req.params.userId, 10);
  const { page, limit } = req.query;
  const parsedPage = positiveInt(page, undefined);
  const parsedLimit = positiveInt(limit, undefined, 200);

  try {
    const reviews = await reviewService.getReviewByUserId(
      userId,
      parsedPage,
      parsedLimit,
    );
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
});

router.get("/trail/:trailId", optionalUser, async (req, res, next) => {
  const trailId = parseInt(req.params.trailId, 10);

  try {
    await assertCanViewTrail(trailId, req.user);
    const reviews = await reviewService.getReviewForTrail(trailId);
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
});

router.post("/", verifyUser, async (req, res, next) => {
  try {
    const reviewData = {
      ...parseBody(reviewSchema, req.body),
      user_id: currentUser(req).id,
    };
    if (reviewData.trail_id) {
      await assertCanViewTrail(reviewData.trail_id, currentUser(req));
    }
    const newReview = await reviewService.createReview(reviewData);
    res.status(201).json(newReview);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", verifyUser, async (req, res, next) => {
  const reviewId = parseInt(req.params.id, 10);

  try {
    await assertOwnsRecord("reviews", reviewId, currentUser(req));
    const deletedReview = await reviewService.deleteReview(reviewId);
    res.status(200).json({
      message: "Review deleted successfully",
      review: deletedReview,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
