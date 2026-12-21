import Booking from "../models/Booking.js";
import User from "../models/User.js";
import Service from "../models/Service.js";
import ProviderProfile from "../models/ProviderProfile.js";
import Complaint from "../models/Complaint.js";

// Counts bookings per status for any filter, e.g. { PENDING: 2, COMPLETED: 5, total: 7 }
const counts = async (match) => {
  const rows = await Booking.aggregate([{ $match: match }, { $group: { _id: "$status", n: { $sum: 1 } } }]);
  const c = Object.fromEntries(rows.map((r) => [r._id, r.n]));
  c.total = rows.reduce((s, r) => s + r.n, 0);
  return c;
};
const recent = (match) => Booking.find(match).populate("customerId", "name").populate("providerId", "name").populate("serviceId", "serviceName").sort("-createdAt").limit(5);
const n = (v) => v || 0;

// GET /api/bookings/my-stats (customer)
export const customerDashboard = async (req, res, next) => {
  try {
    const m = { customerId: req.user._id }, c = await counts(m);
    res.json({ success: true, stats: {
      totalBookings: c.total, upcomingBookings: n(c.PENDING) + n(c.QUOTE_SENT) + n(c.ACCEPTED) + n(c.CONFIRMED) + n(c.IN_PROGRESS),
      completedBookings: n(c.COMPLETED), cancelledBookings: n(c.CANCELLED),
    }, recent: await recent(m) });
  } catch (e) { next(e); }
};

// GET /api/providers/dashboard (provider)
export const providerDashboard = async (req, res, next) => {
  try {
    const m = { providerId: req.user._id }, c = await counts(m);
    const [earn] = await Booking.aggregate([{ $match: { ...m, status: "COMPLETED" } }, { $group: { _id: null, total: { $sum: "$finalPrice" } } }]);
    const profile = await ProviderProfile.findOne({ userId: req.user._id });
    res.json({ success: true, stats: {
      totalBookings: c.total, pendingRequests: n(c.PENDING), acceptedBookings: n(c.ACCEPTED) + n(c.CONFIRMED) + n(c.IN_PROGRESS),
      completedServices: n(c.COMPLETED), estimatedEarnings: n(earn?.total), averageRating: n(profile?.averageRating),
    }, recent: await recent(m) });
  } catch (e) { next(e); }
};

// GET /api/admin/dashboard
export const adminDashboard = async (req, res, next) => {
  try {
    const c = await counts({});
    res.json({ success: true, stats: {
      totalCustomers: await User.countDocuments({ role: "CUSTOMER" }), totalProviders: await User.countDocuments({ role: "SERVICE_PROVIDER" }),
      pendingApprovals: await ProviderProfile.countDocuments({ verificationStatus: "PENDING" }),
      totalBookings: c.total, completedBookings: n(c.COMPLETED), cancelledBookings: n(c.CANCELLED), pendingBookings: n(c.PENDING),
      openComplaints: await Complaint.countDocuments({ status: "OPEN" }),
    }, recent: await recent({}) });
  } catch (e) { next(e); }
};

// GET /api/admin/reports
export const adminReports = async (req, res, next) => {
  try {
    const byCategory = await Booking.aggregate([
      { $group: { _id: "$categoryId", bookings: { $sum: 1 } } },
      { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "c" } },
      { $project: { _id: 0, name: { $arrayElemAt: ["$c.name", 0] }, bookings: 1 } }, { $sort: { bookings: -1 } },
    ]);
    const topProviders = await Booking.aggregate([
      { $match: { status: "COMPLETED" } },
      { $group: { _id: "$providerId", completed: { $sum: 1 }, earnings: { $sum: "$finalPrice" } } }, { $sort: { completed: -1 } }, { $limit: 5 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "u" } },
      { $project: { _id: 0, name: { $arrayElemAt: ["$u.name", 0] }, completed: 1, earnings: 1 } },
    ]);
    const { total, ...byStatus } = await counts({});
    res.json({ success: true, byStatus, byCategory, topProviders });
  } catch (e) { next(e); }
};

// GET /api/admin/bookings?status=
export const adminBookings = async (req, res, next) => {
  try {
    const f = req.query.status ? { status: req.query.status } : {};
    res.json({ success: true, bookings: await Booking.find(f).populate("customerId", "name").populate("providerId", "name").populate("serviceId", "serviceName").sort("-createdAt").limit(200) });
  } catch (e) { next(e); }
};

// GET /api/admin/services  |  PUT /api/admin/services/:id/status { isActive }
export const adminServices = async (req, res, next) => {
  try { res.json({ success: true, services: await Service.find().populate("categoryId", "name").populate("providerId", "name").sort("-createdAt").limit(200) }); } catch (e) { next(e); }
};
export const toggleService = async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== "boolean") { res.status(400); throw new Error("isActive must be true or false"); }
    const s = await Service.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    if (!s) { res.status(404); throw new Error("Service not found"); }
    res.json({ success: true, service: s });
  } catch (e) { next(e); }
};
