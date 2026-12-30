import express from "express";
import { Notification } from "../models/notification.js";
import { authenticateUser } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.use(authenticateUser);
router.get("/", async (req, res) => {
  res.json(await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }));
});
router.put("/:id/read", async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, userId: req.user.id }, { isRead: true });
  res.json({ ok: true });
});
export default router;