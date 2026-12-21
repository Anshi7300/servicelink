import Complaint from "../models/Complaint.js";
import Booking from "../models/Booking.js";
import Notification from "../models/Notification.js";

// POST /api/complaints (customer) body: { bookingId, subject, description }
export const createComplaint = async (req, res, next) => {
  try {
    const { bookingId, subject, description } = req.body;
    if (!bookingId || !subject || !description) { res.status(400); throw new Error("Booking, subject and description are required"); }
    if (!(await Booking.exists({ _id: bookingId, customerId: req.user._id }))) { res.status(404); throw new Error("Booking not found"); }
    if (await Complaint.exists({ bookingId, customerId: req.user._id, status: { $ne: "RESOLVED" } })) { res.status(409); throw new Error("You already have an open complaint for this booking"); }
    res.status(201).json({ success: true, complaint: await Complaint.create({ customerId: req.user._id, bookingId, subject, description }) });
  } catch (e) { next(e); }
};

// GET /api/complaints/my-complaints (customer)
export const getMyComplaints = async (req, res, next) => {
  try { res.json({ success: true, complaints: await Complaint.find({ customerId: req.user._id }).populate({ path: "bookingId", populate: { path: "serviceId", select: "serviceName" } }).sort("-createdAt") }); }
  catch (e) { next(e); }
};

// GET /api/admin/complaints?status=OPEN (admin)
export const getAllComplaints = async (req, res, next) => {
  try {
    const f = req.query.status ? { status: req.query.status } : {};
    res.json({ success: true, complaints: await Complaint.find(f).populate("customerId", "name email").populate({ path: "bookingId", populate: [{ path: "serviceId", select: "serviceName" }, { path: "providerId", select: "name" }] }).sort("-createdAt") });
  } catch (e) { next(e); }
};

// PUT /api/admin/complaints/:id (admin) body: { status, adminResponse }
export const updateComplaint = async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    if (status && !["OPEN", "IN_REVIEW", "RESOLVED"].includes(status)) { res.status(400); throw new Error("Invalid status"); }
    const c = await Complaint.findById(req.params.id);
    if (!c) { res.status(404); throw new Error("Complaint not found"); }
    if (status) c.status = status;
    if (adminResponse !== undefined) c.adminResponse = adminResponse;
    await c.save();
    await Notification.create({ userId: c.customerId, type: "COMPLAINT", title: "Complaint update", message: `Your complaint "${c.subject}" is now ${c.status.replace("_", " ")}.` });
    res.json({ success: true, complaint: c });
  } catch (e) { next(e); }
};
