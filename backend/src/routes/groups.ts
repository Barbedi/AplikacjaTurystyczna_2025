import express, { Request } from "express";
import { rateLimit } from "express-rate-limit";
import { currentUser, verifyUser } from "../middlewares/verifyUser";
import groupsService from "../services/groups";
import { Err } from "../Types";
import {
  groupMessageSchema,
  groupReadSchema,
  groupRouteSchema,
  groupSchema,
  groupTaskDoneSchema,
  groupTaskSchema,
  joinGroupSchema,
  parseBody,
  positiveInt,
} from "../validation";

const router = express.Router();
router.use(verifyUser);

/** Liczba z adresu; zły adres to po prostu brak takiej strony. */
const param = (req: Request<any>, name: string) => {
  const value = Number(req.params[name]);
  if (!Number.isInteger(value) || value < 1 || value > 2_147_483_647) {
    throw new Err("Not found", 404);
  }
  return value;
};

// Żeby nie dało się zgadywać kodów.
const joinLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => String(currentUser(req).id),
  message: { message: "Zbyt wiele prób, spróbuj za minutę" },
});

router.get("/", async (req, res) => {
  res.json(await groupsService.list(currentUser(req).id));
});

router.post("/", async (req, res) => {
  const { name } = parseBody(groupSchema, req.body);
  res.status(201).json(await groupsService.create(currentUser(req).id, name));
});

router.post("/join", joinLimiter, async (req, res) => {
  const { code } = parseBody(joinGroupSchema, req.body);
  res.json(await groupsService.join(currentUser(req).id, code));
});

router.get("/:id", async (req, res) => {
  const messages = positiveInt(req.query["messages"], 50, 1000);
  res.json(
    await groupsService.get(param(req, "id"), currentUser(req).id, messages),
  );
});

router.delete("/:id", async (req, res) => {
  await groupsService.remove(param(req, "id"), currentUser(req).id);
  res.status(204).send();
});

router.delete("/:id/members/:userId", async (req, res) => {
  await groupsService.removeMember(
    param(req, "id"),
    currentUser(req).id,
    param(req, "userId"),
  );
  res.status(204).send();
});

router.put("/:id/route", async (req, res) => {
  await groupsService.saveRoute(
    param(req, "id"),
    currentUser(req).id,
    parseBody(groupRouteSchema, req.body),
  );
  res.status(204).send();
});

router.post("/:id/messages", async (req, res) => {
  const { content } = parseBody(groupMessageSchema, req.body);
  res
    .status(201)
    .json(
      await groupsService.addMessage(
        param(req, "id"),
        currentUser(req).id,
        content,
      ),
    );
});

router.delete("/:id/messages/:messageId", async (req, res) => {
  await groupsService.removeMessage(
    param(req, "id"),
    currentUser(req).id,
    param(req, "messageId"),
  );
  res.status(204).send();
});

router.post("/:id/read", async (req, res) => {
  const { message_id } = parseBody(groupReadSchema, req.body);
  await groupsService.markRead(
    param(req, "id"),
    currentUser(req).id,
    message_id,
  );
  res.status(204).send();
});

router.post("/:id/tasks", async (req, res) => {
  const { content } = parseBody(groupTaskSchema, req.body);
  res
    .status(201)
    .json(
      await groupsService.addTask(
        param(req, "id"),
        currentUser(req).id,
        content,
      ),
    );
});

router.patch("/:id/tasks/:taskId", async (req, res) => {
  const { done } = parseBody(groupTaskDoneSchema, req.body);
  await groupsService.setTaskDone(
    param(req, "id"),
    currentUser(req).id,
    param(req, "taskId"),
    done,
  );
  res.status(204).send();
});

router.delete("/:id/tasks/:taskId", async (req, res) => {
  await groupsService.removeTask(
    param(req, "id"),
    currentUser(req).id,
    param(req, "taskId"),
  );
  res.status(204).send();
});

export default router;
