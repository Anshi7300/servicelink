import Category from "../models/Category.js";
import { deleteImage } from "../utils/uploadImage.js";
import Service from "../models/Service.js";

// GET /api/categories (public): only active categories
export const getCategories = async (req, res, next) => {
  try { res.json({ success: true, categories: await Category.find({ isActive: true }).sort("name") }); }
  catch (e) { next(e); }
};
// GET /api/categories/admin/all (admin): includes inactive
export const getAllCategories = async (req, res, next) => {
  try { res.json({ success: true, categories: await Category.find().sort("name") }); } catch (e) { next(e); }
};
// GET /api/categories/:id (public)
export const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) { res.status(404); throw new Error("Category not found"); }
    res.json({ success: true, category });
  } catch (e) { next(e); }
};
// POST /api/categories (admin)
export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) { res.status(400); throw new Error("Category name is required"); }
    if (await Category.findOne({ name })) { res.status(409); throw new Error("Category already exists"); }
    res.status(201).json({ success: true, category: await Category.create({ name, description }) });
  } catch (e) { next(e); }
};
// PUT /api/categories/:id (admin): only these fields can change
export const updateCategory = async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;
    const category = await Category.findByIdAndUpdate(req.params.id, { name, description, isActive }, { new: true, omitUndefined: true, runValidators: true });
    if (!category) { res.status(404); throw new Error("Category not found"); }
    res.json({ success: true, category });
  } catch (e) { next(e); }
};
// DELETE /api/categories/:id (admin): blocked if services use it
export const deleteCategory = async (req, res, next) => {
  try {
    if (await Service.exists({ categoryId: req.params.id })) { res.status(400); throw new Error("Category has services. Deactivate it instead."); }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) { res.status(404); throw new Error("Category not found"); }
    await deleteImage(category.image?.publicId);
    res.json({ success: true, message: "Category deleted" });
  } catch (e) { next(e); }
};
