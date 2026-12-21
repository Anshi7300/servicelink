import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import ProviderProfile from "../models/ProviderProfile.js";
import Notification from "../models/Notification.js";

// POST /api/reviews (customer) body: { bookingId, rating, comment }
// Rules: own booking, status COMPLETED, one review per booking.
export const createReview = async (req, res, next) => {
  try {
    const { bookingId, comment } = req.body;
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) { res.status(400); throw new Error("Rating must be a whole number from 1 to 5"); }
    const booking = await Booking.findOne({ _id: bookingId, customerId: req.user._id });
    if (!booking) { res.status(404); throw new Error("Booking not found"); }
    if (booking.status !== "COMPLETED") { res.status(400); throw new Error("You can review only completed bookings"); }
    if (await Review.exists({ bookingId })) { res.status(409); throw new Error("You already reviewed this booking"); }

    const review = await Review.create({ customerId: req.user._id, providerId: booking.providerId, bookingId, rating, comment });
    // Recalculate the provider's average from all their reviews
    const [agg] = await Review.aggregate([{ $match: { providerId: booking.providerId } }, { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } }]);
    await ProviderProfile.updateOne({ userId: booking.providerId }, { averageRating: Math.round(agg.avg * 10) / 10, totalReviews: agg.n });
    await Notification.create({ userId: booking.providerId, type: "REVIEW", title: "New review", message: `${req.user.name} rated you ${rating}/5.` });
    res.status(201).json({ success: true, review });
  } catch (e) { next(e); }
};

// GET /api/reviews/mine (customer)
export const getMyReviews = async (req, res, next) => {
  try { res.json({ success: true, reviews: await Review.find({ customerId: req.user._id }).populate("providerId", "name").sort("-createdAt") }); }
  catch (e) { next(e); }
};

// GET /api/providers/:id/reviews (public). :id = provider's user id
export const getProviderReviews = async (req, res, next) => {
  try { res.json({ success: true, reviews: await Review.find({ providerId: req.params.id }).populate("customerId", "name").sort("-createdAt").limit(50) }); }
  catch (e) { next(e); }
};

// GET /api/admin/reviews (admin)
export const getAllReviews = async (req, res, next) => {
  try { res.json({ success: true, reviews: await Review.find().populate("customerId", "name").populate("providerId", "name").sort("-createdAt").limit(200) }); }
  catch (e) { next(e); }
};
