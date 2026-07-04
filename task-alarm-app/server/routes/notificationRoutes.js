import express from "express";
import { createNotification, getNotifications, markAsRead, markOneAsRead, deleteNotification } from "../controllers/notificationController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getNotifications);
router.post("/", protect, async (req, res) => {
  try {
    const { message, type, forRoles, link } = req.body;
    const notification = await createNotification({
      message, type: type || "general", forRoles: forRoles || [], fromUser: req.user.id, link: link || "",
    });
    res.status(201).json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
});
router.put("/read", protect, markAsRead);
router.put("/:id/read", protect, markOneAsRead);
router.delete("/:id", protect, deleteNotification);

export default router;
