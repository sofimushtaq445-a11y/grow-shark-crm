import Notification from "../models/Notification.js";

export const createNotification = async (data) => {
  try {
    return await Notification.create(data);
  } catch (error) {
    console.error("createNotification error:", error.message);
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      forRoles: { $in: [req.user.role] },
    })
      .populate("fromUser", "name email role")
      .sort({ createdAt: -1 })
      .limit(50);

    const unread = await Notification.countDocuments({
      forRoles: { $in: [req.user.role] },
      readBy: { $ne: req.user.id },
    });

    res.status(200).json({ success: true, notifications, unread });
  } catch (error) {
    console.error("getNotifications error:", error.message);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

export const markAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { forRoles: { $in: [req.user.role] }, readBy: { $ne: req.user.id } },
      { $addToSet: { readBy: req.user.id } }
    );
    res.status(200).json({ success: true, message: "All marked as read" });
  } catch (error) {
    console.error("markAsRead error:", error.message);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

export const markOneAsRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: req.user.id },
    });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};
