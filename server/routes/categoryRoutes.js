import express from "express";
import * as c from "../controllers/categoryController.js";
import { uploadCategoryImage } from "../controllers/uploadController.js";
import upload from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
router.get("/", c.getCategories);
router.get("/admin/all", protect, authorize("ADMIN"), c.getAllCategories); // before /:id
router.get("/:id", c.getCategory);
router.post("/", protect, authorize("ADMIN"), c.createCategory);
router.put("/:id", protect, authorize("ADMIN"), c.updateCategory);
router.delete("/:id", protect, authorize("ADMIN"), c.deleteCategory);
router.post("/:id/image", protect, authorize("ADMIN"), upload.single("image"), uploadCategoryImage);
export default router;
