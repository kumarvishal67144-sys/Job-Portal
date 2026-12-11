import express from "express";
import {
  getProfile,
  updateProfile,
  toggleSaveJob,
  getSavedJobs,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getProfile);
router.put("/profile", protect, uploadResume.single("resume"), updateProfile);
router.put("/save-job/:jobId", protect, toggleSaveJob);
router.get("/saved-jobs", protect, getSavedJobs);

export default router;
