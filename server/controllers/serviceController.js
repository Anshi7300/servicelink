import Service from "../models/Service.js";
import Category from "../models/Category.js";
import { deleteImage } from "../utils/uploadImage.js";
import ProviderProfile from "../models/ProviderProfile.js";

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // makes user text safe for regex

// GET /api/services (public). Filters: search, category, minPrice, maxPrice, location, rating, page, limit
// Only services of APPROVED + active providers are returned.
export const getServices = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, location, rating } = req.query;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 9, 50);

    const pf = { verificationStatus: "APPROVED" };
    if (location) pf.serviceAreas = { $regex: escape(location), $options: "i" };
    if (rating) pf.averageRating = { $gte: Number(rating) };
    const profiles = (await ProviderProfile.find(pf).populate("userId", "name isActive")).filter((p) => p.userId?.isActive);
    const byUser = Object.fromEntries(profiles.map((p) => [String(p.userId._id), p]));

    const filter = { isActive: true, providerId: { $in: profiles.map((p) => p.userId._id) } };
    if (category) filter.categoryId = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      const rx = { $regex: escape(search), $options: "i" };
      const cats = await Category.find({ name: rx }).select("_id");
      filter.$or = [{ serviceName: rx }, { description: rx }, { categoryId: { $in: cats.map((c) => c._id) } }];
    }

    const total = await Service.countDocuments(filter);
    const rows = await Service.find(filter).populate("categoryId", "name").sort("-createdAt").skip((page - 1) * limit).limit(limit).lean();
    const services = rows.map((s) => {
      const p = byUser[String(s.providerId)];
      return { ...s, provider: { id: s.providerId, name: p.userId.name, averageRating: p.averageRating, totalReviews: p.totalReviews, experience: p.experience, serviceAreas: p.serviceAreas } };
    });
    res.json({ success: true, services, page, pages: Math.ceil(total / limit), total });
  } catch (e) { next(e); }
};

// GET /api/services/mine (provider)
export const getMyServices = async (req, res, next) => {
  try { res.json({ success: true, services: await Service.find({ providerId: req.user._id }).populate("categoryId", "name").sort("-createdAt") }); }
  catch (e) { next(e); }
};

// GET /api/services/:id (public)
export const getService = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, isActive: true }).populate("categoryId", "name").populate("providerId", "name");
    if (!service) { res.status(404); throw new Error("Service not found"); }
    res.json({ success: true, service });
  } catch (e) { next(e); }
};

// POST /api/services (provider). providerId always comes from the login, never from the request body.
export const createService = async (req, res, next) => {
  try {
    const { categoryId, serviceName, description, pricingType, price, estimatedDuration } = req.body;
    if (!categoryId || !serviceName || !["FIXED", "QUOTE"].includes(pricingType)) { res.status(400); throw new Error("Category, name and pricing type are required"); }
    if (pricingType === "FIXED" && !(Number(price) > 0)) { res.status(400); throw new Error("Fixed price services need a price above 0"); }
    if (!(await Category.exists({ _id: categoryId, isActive: true }))) { res.status(404); throw new Error("Category not found"); }
    const service = await Service.create({ categoryId, providerId: req.user._id, serviceName, description, pricingType, price: pricingType === "FIXED" ? Number(price) : undefined, estimatedDuration });
    res.status(201).json({ success: true, service });
  } catch (e) { next(e); }
};

// PUT /api/services/:id (owner provider)
export const updateService = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, providerId: req.user._id });
    if (!service) { res.status(404); throw new Error("Service not found"); }
    ["serviceName", "description", "price", "estimatedDuration", "isActive"].forEach((f) => { if (req.body[f] !== undefined) service[f] = req.body[f]; });
    res.json({ success: true, service: await service.save() });
  } catch (e) { next(e); }
};

// DELETE /api/services/:id (owner provider)
export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndDelete({ _id: req.params.id, providerId: req.user._id });
    if (!service) { res.status(404); throw new Error("Service not found"); }
    await deleteImage(service.image?.publicId);
    res.json({ success: true, message: "Service deleted" });
  } catch (e) { next(e); }
};
