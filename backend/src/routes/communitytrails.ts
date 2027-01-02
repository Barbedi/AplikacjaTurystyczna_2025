import { parseBody, shareTrailSchema } from "../validation";
import express from "express";
const router = express.Router();
import {
  assertOwnerOrAdmin,
  currentUser,
  verifyUser,
} from "../middlewares/verifyUser";
import { assertCanViewTrail, assertOwnsRecord } from "../services/access";
import communityTrailsService from "../services/communitytrails";

router.post("/", verifyUser, async (req, res, next) => {
  const userId = (req.user as { id: number }).id;

  try {
    const { trailId, description } = parseBody(shareTrailSchema, req.body);
    // Cudzą trasę można udostępnić tylko wtedy, gdy jest publiczna.
    if (trailId) {
      const trail = await assertCanViewTrail(trailId, currentUser(req));
      if (!trail.is_public) {
        assertOwnerOrAdmin(currentUser(req), trail.created_by);
      }
    }
    const newTrail = await communityTrailsService.createCommunityTrail(
      userId,
      trailId,
      description,
    );
    res.status(201).json(newTrail);
  } catch (error) {
    next(error);
  }
});

router.get("/", verifyUser, async (req, res, next) => {
  try {
    const trails = await communityTrailsService.getCommunityTrails(
      currentUser(req).id,
    );
    res.status(200).json(trails);
  } catch (error) {
    next(error);
  }
});
router.get("/:sharedId", verifyUser, async (req, res, next) => {
  const sharedId = parseInt(req.params["sharedId"] || "0", 10);
  try {
    const trail = await communityTrailsService.getCommunityTrailsBySharedId(
      sharedId,
      currentUser(req).id,
    );
    res.status(200).json(trail);
  } catch (error) {
    next(error);
  }
});

router.delete("/:sharedId", verifyUser, async (req, res, next) => {
  const sharedId = parseInt(req.params["sharedId"] || "0", 10);
  try {
    await assertOwnsRecord("shared_trails", sharedId, currentUser(req));
    await communityTrailsService.deleteCommunityTrail(sharedId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
