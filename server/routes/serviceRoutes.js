import express from "express";
import * as s from "../controllers/serviceController.js";
import { uploadServiceImage } from "../controllers/uploadController.js";
import upload from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();
const provider = [protect, authorize("SERVICE_PROVIDER")];
router.get("/", s.getServices);
router.get("/mine", ...provider, s.getMyServices); // before /:id
router.get("/:id", s.getService);
router.post("/", ...provider, s.createService);
router.put("/:id", ...provider, s.updateService);
router.delete("/:id", ...provider, s.deleteService);
router.post("/:id/image", ...provider, upload.single("image"), uploadServiceImage);
export default router;
