import { Router } from "express";
import {
  getNotifications,
  markNotificationRead,
  getUnreadCount
} from "./notification.controller";
import { requireAuth } from "../../middleware/auth.middleware"; // adjust path if needed


const router = Router();

router.get("/", requireAuth, getNotifications);
router.patch("/:id/read", requireAuth, markNotificationRead);
router.get("/unread-count", requireAuth, getUnreadCount);
export default router;