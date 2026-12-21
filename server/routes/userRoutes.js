import express from "express";
import { getProfile, updateProfile } from "../controllers/userController.js";
import { uploadProfileImage } from "../controllers/uploadController.js";
import upload from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/profile/image", protect, upload.single("image"), uploadProfileImage);
export default router;
