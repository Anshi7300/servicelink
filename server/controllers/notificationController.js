import Notification from "../models/Notification.js";

// GET /api/notifications (own, latest 50) + unread count
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id }).sort("-createdAt").limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (e) { next(e); }
};

// PUT /api/notifications/read-all
export const markAllRead = async (req, res, next) => {
  try { await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true }); res.json({ success: true }); } catch (e) { next(e); }
};

// PUT /api/notifications/:id/read (only own notification)
export const markRead = async (req, res, next) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { isRead: true }, { new: true });
    if (!n) { res.status(404); throw new Error("Notification not found"); }
    res.json({ success: true, notification: n });
  } catch (e) { next(e); }
};
