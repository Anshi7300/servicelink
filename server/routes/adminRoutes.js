import express from "express";
import * as a from "../controllers/adminController.js";
import { getAllComplaints, updateComplaint } from "../controllers/complaintController.js";
import { getAllReviews } from "../controllers/reviewController.js";
import * as d from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
router.use(protect, authorize("ADMIN")); // every admin route needs ADMIN role
router.get("/providers", a.getProviders);
router.put("/providers/:id/verification", a.updateVerification);
router.get("/users", a.getUsers);
router.put("/users/:id/status", a.updateUserStatus);
router.get("/complaints", getAllComplaints);
router.put("/complaints/:id", updateComplaint);
router.get("/reviews", getAllReviews);
router.get("/dashboard", d.adminDashboard);
router.get("/reports", d.adminReports);
router.get("/bookings", d.adminBookings);
router.get("/services", d.adminServices);
router.put("/services/:id/status", d.toggleService);
export default router;
