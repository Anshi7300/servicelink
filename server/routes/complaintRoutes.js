import express from "express";
import { createComplaint, getMyComplaints } from "../controllers/complaintController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
router.post("/", protect, authorize("CUSTOMER"), createComplaint);
router.get("/my-complaints", protect, authorize("CUSTOMER"), getMyComplaints);
export default router;
