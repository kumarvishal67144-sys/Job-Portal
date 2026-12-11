import express from "express";
import {
  applyToJob,
  getMyApplications,
  getApplicantsForJob,
  updateApplicationStatus,
  checkJobApplication,
} from "../controllers/applicationController.js";
import { protect, companyOrAdmin } from "../middleware/authMiddleware.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/:jobId", protect, uploadResume.single("resume"), applyToJob);
router.get("/my", protect, getMyApplications);
router.get("/check/:jobId", protect, checkJobApplication);
router.get("/job/:jobId", protect, companyOrAdmin, getApplicantsForJob);
router.put("/:id/status", protect, companyOrAdmin, updateApplicationStatus);

export default router;
