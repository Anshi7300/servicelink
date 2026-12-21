import express from "express";
import * as b from "../controllers/bookingController.js";
import { customerDashboard } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const customer = [protect, authorize("CUSTOMER")];
const provider = [protect, authorize("SERVICE_PROVIDER")];
const either = [protect, authorize("CUSTOMER", "SERVICE_PROVIDER")];

router.post("/", ...customer, b.createBooking);
router.get("/my-stats", ...customer, customerDashboard);
router.get("/my-bookings", ...customer, b.getMyBookings); // fixed paths above /:id
router.get("/provider-bookings", ...provider, b.getProviderBookings);
router.get("/:id", protect, b.getBooking);
router.put("/:id/status", ...either, b.updateStatus);
router.post("/:id/quote", ...provider, b.sendQuote);
router.post("/:id/accept-quote", ...customer, b.acceptQuote);
router.post("/:id/generate-otp", ...customer, b.generateCompletionOTP);
router.post("/:id/verify-completion", ...provider, b.verifyCompletion);
export default router;
