import Job from "../models/Job.js";
import { canManageJob } from "../utils/permissions.js";

// Only these fields can be set from the request body, so a client can't
// overwrite things like postedBy. `company` is handled separately below.
const JOB_FIELDS = [
  "title",
  "description",
  "requirements",
  "location",
  "jobType",
  "category",
  "salaryMin",
  "salaryMax",
  "experience",
  "isActive",
];

const pickJobFields = (body) =>
  JOB_FIELDS.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

const errorStatus = (err) =>
  err.name === "ValidationError" || err.name === "CastError" ? 400 : 500;

// @route POST /api/jobs (admin or company)
// A company account always releases jobs under its own company.
// An admin picks the company via `company` in the body.
export const createJob = async (req, res) => {
  try {
    let companyId;
    if (req.user.role === "company") {
      companyId = req.user.company;
      if (!companyId) {
        return res.status(400).json({ message: "Your account has no company profile" });
      }
    } else {
      companyId = req.body.company;
      if (!companyId) return res.status(400).json({ message: "Company is required" });
    }

    const fields = pickJobFields(req.body);
    if (fields.salaryMin !== undefined && fields.salaryMax !== undefined && Number(fields.salaryMin) > Number(fields.salaryMax)) {
      return res.status(400).json({ message: "Minimum salary cannot be greater than maximum salary" });
    }

    const job = await Job.create({
      ...fields,
      company: companyId,
      postedBy: req.user._id,
    });
    res.status(201).json(job);
  } catch (err) {
    res.status(errorStatus(err)).json({ message: err.message });
  }
};

// @route GET /api/jobs  (public, supports search + filters)
// query params: keyword, location, category, jobType, experience
export const getJobs = async (req, res) => {
  try {
    const { keyword, location, category, jobType, experience } = req.query;
    const filter = { isActive: true };

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }
    if (location) filter.location = { $regex: location, $options: "i" };
    if (category) filter.category = category;
    if (jobType) filter.jobType = jobType;
    if (experience) filter.experience = experience;

    const jobs = await Job.find(filter)
      .populate("company", "name logo location")
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/jobs/:id
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("company");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/jobs/:id (admin, or the company that owns the job)
// Also used to close/reopen a job: { isActive: false | true }
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!canManageJob(req.user, job)) {
      return res.status(403).json({ message: "You can only edit your own company's jobs" });
    }

    const fields = pickJobFields(req.body);
    if (fields.salaryMin !== undefined && fields.salaryMax !== undefined && Number(fields.salaryMin) > Number(fields.salaryMax)) {
      return res.status(400).json({ message: "Minimum salary cannot be greater than maximum salary" });
    }
    const nextMin = fields.salaryMin !== undefined ? Number(fields.salaryMin) : Number(job.salaryMin);
    const nextMax = fields.salaryMax !== undefined ? Number(fields.salaryMax) : Number(job.salaryMax);
    if (nextMin > nextMax) {
      return res.status(400).json({ message: "Minimum salary cannot be greater than maximum salary" });
    }
    job.set(fields);
    // Only admins may move a job to a different company
    if (req.user.role === "admin" && req.body.company) job.company = req.body.company;

    await job.save();
    res.json(job);
  } catch (err) {
    res.status(errorStatus(err)).json({ message: err.message });
  }
};

// @route DELETE /api/jobs/:id (admin, or the company that owns the job)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!canManageJob(req.user, job)) {
      return res.status(403).json({ message: "You can only delete your own company's jobs" });
    }

    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/jobs/admin/all (admin - includes inactive jobs)
export const getAllJobsAdmin = async (req, res) => {
  try {
    const jobs = await Job.find().populate("company", "name logo").sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/jobs/mine (company - every job this company has released, incl. closed)
export const getMyCompanyJobs = async (req, res) => {
  try {
    if (!req.user.company) return res.json([]);
    const jobs = await Job.find({ company: req.user.company })
      .populate("company", "name logo")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
