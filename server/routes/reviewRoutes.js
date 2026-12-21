import express from "express";
import { createReview, getMyReviews } from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
router.post("/", protect, authorize("CUSTOMER"), createReview);
router.get("/mine", protect, authorize("CUSTOMER"), getMyReviews);
export default router;
