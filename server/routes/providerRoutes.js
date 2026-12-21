import express from "express";
import * as p from "../controllers/providerController.js";
import { getProviderReviews } from "../controllers/reviewController.js";
import { providerDashboard } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const provider = [protect, authorize("SERVICE_PROVIDER")];
router.get("/", p.getProviders);
router.get("/dashboard", ...provider, providerDashboard);
router.get("/profile", ...provider, p.getMyProfile); // fixed paths must stay above /:id
router.post("/profile", ...provider, p.saveProfile);
router.put("/profile", ...provider, p.saveProfile);
router.put("/availability", ...provider, p.updateAvailability);
router.get("/:id/reviews", getProviderReviews);
router.get("/:id", p.getProvider);
export default router;
