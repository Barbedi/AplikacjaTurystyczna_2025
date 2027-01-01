import { commentSchema, parseBody } from "../validation";
import express from "express";
const router = express.Router();
import { currentUser, verifyUser } from "../middlewares/verifyUser";
import { assertOwnsRecord } from "../services/access";
import commentSharedService from "../services/commentShared";

router.get("/:sharedTrailId", verifyUser, async (req, res, next) => {
  const sharedTrailId = parseInt(req.params["sharedTrailId"] || "0", 10);
  try {
    const comments = await commentSharedService.getCommentsBySharedTrailId(
      sharedTrailId,
      currentUser(req).id,
    );
    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
});

router.post("/", verifyUser, async (req, res, next) => {
  try {
    const comment = {
      ...parseBody(commentSchema, req.body),
      user_id: currentUser(req).id,
    };
    const newComment = await commentSharedService.addComment(comment);
    res.status(201).send(newComment);
  } catch (error) {
    next(error);
  }
});

router.post("/:commentId/like", verifyUser, async (req, res, next) => {
  const commentId = parseInt(req.params["commentId"] || "0", 10);
  try {
    await commentSharedService.likeComment(currentUser(req).id, commentId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.delete("/:commentId/like", verifyUser, async (req, res, next) => {
  const commentId = parseInt(req.params["commentId"] || "0", 10);
  try {
    await commentSharedService.unlikeComment(currentUser(req).id, commentId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.delete("/:commentId", verifyUser, async (req, res, next) => {
  const commentId = parseInt(req.params["commentId"] || "0", 10);
  try {
    await assertOwnsRecord(
      "shared_trail_comments",
      commentId,
      currentUser(req),
    );
    const deletedComment = await commentSharedService.deleteComment(commentId);
    res.status(200).json(deletedComment);
  } catch (error) {
    next(error);
  }
});

export default router;
