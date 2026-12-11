import express from "express";
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getAllJobsAdmin,
  getMyCompanyJobs,
} from "../controllers/jobController.js";
import {
  protect,
  adminOnly,
  companyOnly,
  companyOrAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getJobs);
router.get("/admin/all", protect, adminOnly, getAllJobsAdmin);
router.get("/mine", protect, companyOnly, getMyCompanyJobs); // must stay above "/:id"
router.get("/:id", getJobById);
router.post("/", protect, companyOrAdmin, createJob);
router.put("/:id", protect, companyOrAdmin, updateJob);
router.delete("/:id", protect, companyOrAdmin, deleteJob);

export default router;
