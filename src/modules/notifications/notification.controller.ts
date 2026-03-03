import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";
import {
  getUserNotifications,
  markAsRead, 
  getUnreadNotificationCount
} from "./notification.service";

// GET /notifications

//  Fetch all notifications for the logged-in user

export async function getNotifications(req: AuthRequest, res: Response) {
  // Safety check: ensure req.user exists
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized" });
  }

  const userId = req.user.userId;

  try {
    const notifications = await getUserNotifications(userId);

    res.status(200).json({
      status: "success",
      data: notifications
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch notifications"
    });
  }
}


 // PATCH /notifications/:id/read
 // Mark a specific notification as read

export async function markNotificationRead(req: AuthRequest, res: Response) {
  // Safety check: ensure req.user exists
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized" });
  }

  const userId = req.user.userId;

  // req.params.id can technically be string | string[], so cast safely
  if (Array.isArray(req.params.id)) {
    return res.status(400).json({ message: "Invalid notification ID" });
  }

  const notificationId = req.params.id;

  try {
    const updated = await markAsRead(notificationId, userId);

    if (!updated) {
      return res.status(404).json({
        status: "error",
        message: "Notification not found"
      });
    }

    res.status(200).json({
      status: "success",
      data: updated
    });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to mark notification as read"
    });
  }
}


export async function getUnreadCount(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized" });
  }

  const userId = req.user.userId;

  try {
    const count = await getUnreadNotificationCount(userId);

    res.status(200).json({
      status: "success",
      data: { unreadCount: count }
    });
  } catch (error) {
    console.error("Error fetching unread count:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch unread notifications count"
    });
  }
}