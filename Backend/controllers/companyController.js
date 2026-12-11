import Company from "../models/Company.js";

// @route POST /api/companies  (admin)
export const createCompany = async (req, res) => {
  try {
    const { name, description, location, website } = req.body;
    if (!name) return res.status(400).json({ message: "Company name is required" });

    const company = await Company.create({
      name,
      description,
      location,
      website,
      logo: req.file ? `/uploads/logos/${req.file.filename}` : "",
      createdBy: req.user._id,
    });
    res.status(201).json(company);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/companies
export const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/companies/:id
export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/companies/:id (admin)
export const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });

    const { name, description, location, website } = req.body;
    if (name) company.name = name;
    if (description !== undefined) company.description = description;
    if (location !== undefined) company.location = location;
    if (website !== undefined) company.website = website;
    if (req.file) company.logo = `/uploads/logos/${req.file.filename}`;

    await company.save();
    res.json(company);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/companies/:id (admin)
export const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json({ message: "Company deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
