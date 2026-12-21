import ProviderProfile from "../models/ProviderProfile.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// GET /api/admin/providers?status=PENDING
export const getProviders = async (req, res, next) => {
  try {
    const f = req.query.status ? { verificationStatus: req.query.status } : {};
    const providers = await ProviderProfile.find(f).populate("userId", "name email phone isActive").populate("serviceCategories", "name").sort("-createdAt");
    res.json({ success: true, providers });
  } catch (e) { next(e); }
};

// PUT /api/admin/providers/:id/verification  body: { status: "APPROVED" | "REJECTED" }  (:id = profile id)
export const updateVerification = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["APPROVED", "REJECTED"].includes(status)) { res.status(400); throw new Error("Status must be APPROVED or REJECTED"); }
    const profile = await ProviderProfile.findById(req.params.id);
    if (!profile) { res.status(404); throw new Error("Provider profile not found"); }
    profile.verificationStatus = status;
    await profile.save();
    await Notification.create({
      userId: profile.userId, type: "ACCOUNT",
      title: status === "APPROVED" ? "Profile approved" : "Profile rejected",
      message: status === "APPROVED" ? "Your profile is now visible to customers." : "Your profile was rejected. Update your details and it will be reviewed again.",
    });
    res.json({ success: true, profile });
  } catch (e) { next(e); }
};

// GET /api/admin/users?role=CUSTOMER
export const getUsers = async (req, res, next) => {
  try {
    const f = req.query.role ? { role: req.query.role } : {};
    res.json({ success: true, users: await User.find(f).sort("-createdAt").limit(200) });
  } catch (e) { next(e); }
};

// PUT /api/admin/users/:id/status  body: { isActive: true|false }
export const updateUserStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== "boolean") { res.status(400); throw new Error("isActive must be true or false"); }
    const user = await User.findById(req.params.id);
    if (!user) { res.status(404); throw new Error("User not found"); }
    if (user.role === "ADMIN") { res.status(403); throw new Error("Admin accounts cannot be changed here"); }
    user.isActive = req.body.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (e) { next(e); }
};
