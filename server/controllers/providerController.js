import ProviderProfile from "../models/ProviderProfile.js";
import Availability from "../models/Availability.js";
import Service from "../models/Service.js";

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const shape = (p) => ({
  id: p.userId._id, name: p.userId.name, profileImage: p.userId.profileImage, description: p.description,
  experience: p.experience, qualifications: p.qualifications, serviceAreas: p.serviceAreas,
  serviceCategories: p.serviceCategories, averageRating: p.averageRating, totalReviews: p.totalReviews,
});

// GET /api/providers (public): APPROVED providers only. Filters: category, location, rating, page
export const getProviders = async (req, res, next) => {
  try {
    const { category, location, rating } = req.query;
    const page = Math.max(Number(req.query.page) || 1, 1), limit = 9;
    const f = { verificationStatus: "APPROVED" };
    if (category) f.serviceCategories = category;
    if (location) f.serviceAreas = { $regex: escape(location), $options: "i" };
    if (rating) f.averageRating = { $gte: Number(rating) };
    const all = (await ProviderProfile.find(f).populate("userId", "name isActive profileImage").populate("serviceCategories", "name").sort("-averageRating")).filter((p) => p.userId?.isActive);
    res.json({ success: true, providers: all.slice((page - 1) * limit, page * limit).map(shape), total: all.length, pages: Math.ceil(all.length / limit), page });
  } catch (e) { next(e); }
};

// GET /api/providers/:id (public). :id is the provider's USER id. Only APPROVED providers.
export const getProvider = async (req, res, next) => {
  try {
    const p = await ProviderProfile.findOne({ userId: req.params.id, verificationStatus: "APPROVED" }).populate("userId", "name isActive profileImage").populate("serviceCategories", "name");
    if (!p || !p.userId.isActive) { res.status(404); throw new Error("Provider not found"); }
    const services = await Service.find({ providerId: req.params.id, isActive: true }).populate("categoryId", "name");
    const availability = await Availability.findOne({ providerId: req.params.id });
    res.json({ success: true, provider: shape(p), services, availability });
  } catch (e) { next(e); }
};

// GET /api/providers/profile (provider): own profile + availability
export const getMyProfile = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ userId: req.user._id });
    const availability = await Availability.findOne({ providerId: req.user._id });
    res.json({ success: true, profile, availability });
  } catch (e) { next(e); }
};

// POST or PUT /api/providers/profile (provider): create/update own profile.
// verificationStatus can never be set here. A REJECTED profile goes back to PENDING after edits.
export const saveProfile = async (req, res, next) => {
  try {
    const profile = (await ProviderProfile.findOne({ userId: req.user._id })) || new ProviderProfile({ userId: req.user._id });
    ["description", "experience", "qualifications", "serviceAreas", "serviceCategories"].forEach((f) => { if (req.body[f] !== undefined) profile[f] = req.body[f]; });
    if (Number(profile.experience) < 0) { res.status(400); throw new Error("Experience cannot be negative"); }
    if (profile.verificationStatus === "REJECTED") profile.verificationStatus = "PENDING";
    res.json({ success: true, profile: await profile.save() });
  } catch (e) { next(e); }
};

// PUT /api/providers/availability (provider)
export const updateAvailability = async (req, res, next) => {
  try {
    const { availableDays = [], timeSlots = [], unavailableDates = [] } = req.body;
    if (!availableDays.every((d) => DAYS.includes(d))) { res.status(400); throw new Error("Invalid day in availableDays"); }
    if (!timeSlots.every((t) => /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(t))) { res.status(400); throw new Error("Time slots must look like 10:00-11:00"); }
    const availability = await Availability.findOneAndUpdate({ providerId: req.user._id }, { availableDays, timeSlots, unavailableDates }, { new: true, upsert: true, runValidators: true });
    res.json({ success: true, availability });
  } catch (e) { next(e); }
};
