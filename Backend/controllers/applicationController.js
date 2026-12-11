import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { canManageJob } from "../utils/permissions.js";

// @route POST /api/applications/:jobId  (user)
export const applyToJob = async (req, res) => {
  try {
    if (req.user.role !== "user") {
      return res.status(403).json({ message: "Only job seeker accounts can apply for jobs" });
    }

    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!job.isActive) {
      return res.status(400).json({ message: "This job is closed and is no longer accepting applications" });
    }

    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) {
      return res.status(400).json({ message: "You have already applied to this job" });
    }

    const resumePath = req.file
      ? `/uploads/resumes/${req.file.filename}`
      : req.user.resume;

    if (!resumePath) {
      return res.status(400).json({ message: "Please upload a resume to apply" });
    }

    try {
      const application = await Application.create({
        job: jobId,
        applicant: req.user._id,
        resume: resumePath,
        coverLetter: req.body.coverLetter || "",
      });

      res.status(201).json(application);
    } catch (createErr) {
      // The compound unique index also protects against two simultaneous
      // requests creating more than one application for the same job/user.
      if (createErr?.code === 11000) {
        return res.status(400).json({ message: "You have already applied to this job" });
      }
      throw createErr;
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/applications/check/:jobId  (user)
export const checkJobApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user._id,
    }).select("_id status createdAt");

    res.json({
      applied: Boolean(application),
      application: application || null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/applications/my  (user - jobs they applied to)
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate({ path: "job", populate: { path: "company", select: "name logo location" } })
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/applications/job/:jobId  (admin, or the company that owns the job)
export const getApplicantsForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!canManageJob(req.user, job)) {
      return res.status(403).json({ message: "You can only view applicants for your own jobs" });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate("applicant", "name email phone resume")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/applications/:id/status  (admin, or the company that owns the job)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!Application.schema.path("status").enumValues.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const application = await Application.findById(req.params.id).populate("job", "company");
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (!application.job || !canManageJob(req.user, application.job)) {
      return res
        .status(403)
        .json({ message: "You can only update applications for your own jobs" });
    }

    application.status = status;
    await application.save();
    res.json({ ...application.toObject(), job: application.job._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
