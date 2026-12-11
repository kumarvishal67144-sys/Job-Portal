import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getResume, saveResume, deleteResume } from "../controllers/resumeController.js";

const router = express.Router();
router.get("/", protect, getResume);
router.post("/", protect, saveResume);
router.delete("/", protect, deleteResume);

export default router;
