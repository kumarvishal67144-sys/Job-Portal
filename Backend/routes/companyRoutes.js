import express from "express";
import {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
} from "../controllers/companyController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadLogo } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getCompanies);
router.get("/:id", getCompanyById);
router.post("/", protect, adminOnly, uploadLogo.single("logo"), createCompany);
router.put("/:id", protect, adminOnly, uploadLogo.single("logo"), updateCompany);
router.delete("/:id", protect, adminOnly, deleteCompany);

export default router;
