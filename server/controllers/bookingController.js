import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import ProviderProfile from "../models/ProviderProfile.js";
import Availability from "../models/Availability.js";
import Review from "../models/Review.js";
import Notification from "../models/Notification.js";
import { generateOTP, hashOTP, compareOTP } from "../utils/generateOTP.js";

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const BLOCKING = ["ACCEPTED", "CONFIRMED", "IN_PROGRESS"]; // statuses that occupy a time slot
// Fields the customer must fill, per category (client/src/config/categoryFields.js must match)
const REQUIRED = {
  "Home Services": ["problemDescription"],
  Education: ["subject", "grade", "mode"],
  "Pet Care": ["petType", "breed", "serviceRequired"],
  "Vehicle Care": ["vehicleType", "brand", "model", "serviceRequired"],
};
// Allowed status changes: who can move a booking from which status to which
const PROVIDER_RULES = { PENDING: ["ACCEPTED", "REJECTED"], ACCEPTED: ["IN_PROGRESS"], CONFIRMED: ["IN_PROGRESS"] };
const CUSTOMER_RULES = { PENDING: ["CANCELLED"], QUOTE_SENT: ["REJECTED", "CANCELLED"], ACCEPTED: ["CANCELLED"], CONFIRMED: ["CANCELLED"] };

const fail = (res, code, msg) => { res.status(code); throw new Error(msg); };
const notify = (userId, title, message) => Notification.create({ userId, title, message, type: "BOOKING" });
const same = (a, b) => String(a) === String(b);
const slotTaken = (b) => Booking.exists({ providerId: b.providerId, bookingDate: b.bookingDate, timeSlot: b.timeSlot, status: { $in: BLOCKING }, _id: { $ne: b._id } });
const populateAll = (q) => q.populate("customerId", "name phone email").populate("providerId", "name phone").populate("serviceId", "serviceName pricingType price").populate("categoryId", "name");

async function loadOwned(req, res, who, statuses) {
  const b = await Booking.findById(req.params.id);
  if (!b) fail(res, 404, "Booking not found");
  if (!same(who === "customer" ? b.customerId : b.providerId, req.user._id)) fail(res, 403, "This booking does not belong to you");
  if (statuses && !statuses.includes(b.status)) fail(res, 400, `Not allowed while booking is ${b.status}`);
  return b;
}

// POST /api/bookings (customer)
export const createBooking = async (req, res, next) => {
  try {
    const { serviceId, bookingDate, timeSlot, address, customerRequirements, categorySpecificDetails = {} } = req.body;
    const service = await Service.findOne({ _id: serviceId, isActive: true }).populate("categoryId", "name");
    if (!service) fail(res, 404, "Service not found");
    const profile = await ProviderProfile.findOne({ userId: service.providerId, verificationStatus: "APPROVED" }).populate("userId", "isActive");
    if (!profile || !profile.userId.isActive) fail(res, 404, "Provider is not available");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate || "")) fail(res, 400, "bookingDate must look like 2026-12-25");
    const date = new Date(`${bookingDate}T00:00:00.000Z`);
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    if (isNaN(date) || date < today) fail(res, 400, "Choose today or a future date");
    const av = await Availability.findOne({ providerId: service.providerId });
    if (!av || !av.availableDays.includes(DAYS[date.getUTCDay()])) fail(res, 400, "Provider does not work on this day");
    if (!av.timeSlots.includes(timeSlot)) fail(res, 400, "Invalid time slot");
    if (av.unavailableDates.some((d) => d.getTime() === date.getTime())) fail(res, 400, "Provider is off on this date");
    if (!address) fail(res, 400, "Address is required");
    const missing = (REQUIRED[service.categoryId.name] || []).filter((f) => !categorySpecificDetails[f]);
    if (missing.length) fail(res, 400, `Missing details: ${missing.join(", ")}`);

    const draft = { providerId: service.providerId, bookingDate: date, timeSlot };
    if (await slotTaken(draft)) fail(res, 409, "This time slot is already booked. Please choose another.");
    if (await Booking.exists({ ...draft, customerId: req.user._id, status: { $in: ["PENDING", "QUOTE_SENT"] } })) fail(res, 409, "You already have a request for this slot");

    // price, type and ownership come from the database, never from the request body
    const booking = await Booking.create({
      ...draft, customerId: req.user._id, serviceId: service._id, categoryId: service.categoryId._id, address, customerRequirements,
      categorySpecificDetails, bookingType: service.pricingType, finalPrice: service.pricingType === "FIXED" ? service.price : undefined,
    });
    await notify(service.providerId, "New booking request", `${req.user.name} requested ${service.serviceName} on ${bookingDate}.`);
    res.status(201).json({ success: true, booking });
  } catch (e) { next(e); }
};

// GET /api/bookings/my-bookings (customer)  |  GET /api/bookings/provider-bookings (provider). Optional ?status=
const listFor = (field) => async (req, res, next) => {
  try {
    const f = { [field]: req.user._id };
    if (req.query.status) f.status = req.query.status;
    res.json({ success: true, bookings: await populateAll(Booking.find(f).sort("-createdAt").limit(100)) });
  } catch (e) { next(e); }
};
export const getMyBookings = listFor("customerId");
export const getProviderBookings = listFor("providerId");

// GET /api/bookings/:id (customer, provider of this booking, or admin)
export const getBooking = async (req, res, next) => {
  try {
    const b = await populateAll(Booking.findById(req.params.id));
    if (!b) fail(res, 404, "Booking not found");
    const ok = req.user.role === "ADMIN" || same(b.customerId._id, req.user._id) || same(b.providerId._id, req.user._id);
    if (!ok) fail(res, 403, "This booking does not belong to you");
    res.json({ success: true, booking: b, review: await Review.findOne({ bookingId: b._id }) }); // review is null until the customer reviews
  } catch (e) { next(e); }
};

// PUT /api/bookings/:id/status  body: { status }
export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const b = await Booking.findById(req.params.id);
    if (!b) fail(res, 404, "Booking not found");
    const asProvider = same(b.providerId, req.user._id), asCustomer = same(b.customerId, req.user._id);
    if (!asProvider && !asCustomer) fail(res, 403, "This booking does not belong to you");
    const allowed = (asProvider ? PROVIDER_RULES : CUSTOMER_RULES)[b.status] || [];
    if (!allowed.includes(status)) fail(res, 400, `Cannot change ${b.status} to ${status}`);
    if (status === "ACCEPTED") {
      if (b.bookingType !== "FIXED") fail(res, 400, "Send a quotation for quote-based bookings");
      if (await slotTaken(b)) fail(res, 409, "This slot is already taken by another booking");
    }
    b.status = status;
    await b.save();
    await notify(asProvider ? b.customerId : b.providerId, "Booking update", `Booking is now ${status.replace("_", " ")}.`);
    res.json({ success: true, booking: b });
  } catch (e) { next(e); }
};

// POST /api/bookings/:id/quote (provider) body: { quotedPrice }
export const sendQuote = async (req, res, next) => {
  try {
    const b = await loadOwned(req, res, "provider", ["PENDING"]);
    if (b.bookingType !== "QUOTE") fail(res, 400, "This is a fixed price booking");
    const price = Number(req.body.quotedPrice);
    if (!(price > 0)) fail(res, 400, "Enter a quote above 0");
    b.quotedPrice = price; b.status = "QUOTE_SENT";
    await b.save();
    await notify(b.customerId, "Quotation received", `You received a quote of ₹${price}.`);
    res.json({ success: true, booking: b });
  } catch (e) { next(e); }
};

// POST /api/bookings/:id/accept-quote (customer)
export const acceptQuote = async (req, res, next) => {
  try {
    const b = await loadOwned(req, res, "customer", ["QUOTE_SENT"]);
    if (await slotTaken(b)) fail(res, 409, "This slot was taken meanwhile. Please book another slot.");
    b.status = "CONFIRMED"; b.finalPrice = b.quotedPrice;
    await b.save();
    await notify(b.providerId, "Quote accepted", "The customer accepted your quote. Booking confirmed.");
    res.json({ success: true, booking: b });
  } catch (e) { next(e); }
};

// POST /api/bookings/:id/generate-otp (customer, only when IN_PROGRESS). The plain OTP is shown once and never stored.
export const generateCompletionOTP = async (req, res, next) => {
  try {
    const b = await loadOwned(req, res, "customer", ["IN_PROGRESS"]);
    const otp = generateOTP();
    b.completionOTPHash = await hashOTP(otp);
    b.otpExpiry = new Date(Date.now() + 60 * 60 * 1000); // valid for 1 hour
    await b.save();
    res.json({ success: true, otp, expiresAt: b.otpExpiry });
  } catch (e) { next(e); }
};

// POST /api/bookings/:id/verify-completion (provider) body: { otp }
export const verifyCompletion = async (req, res, next) => {
  try {
    const b = await Booking.findById(req.params.id).select("+completionOTPHash");
    if (!b) fail(res, 404, "Booking not found");
    if (!same(b.providerId, req.user._id)) fail(res, 403, "This booking does not belong to you");
    if (b.status !== "IN_PROGRESS") fail(res, 400, "Booking is not in progress");
    if (!b.completionOTPHash || !b.otpExpiry) fail(res, 400, "Ask the customer to generate an OTP first");
    if (b.otpExpiry < new Date()) fail(res, 400, "OTP expired. Ask the customer for a new one.");
    if (!(await compareOTP(String(req.body.otp || ""), b.completionOTPHash))) fail(res, 400, "Wrong OTP");
    b.status = "COMPLETED"; b.completionOTPHash = undefined; b.otpExpiry = undefined;
    await b.save();
    await notify(b.customerId, "Service completed", "Your service was marked completed. You can now leave a review.");
    res.json({ success: true, booking: b });
  } catch (e) { next(e); }
};
