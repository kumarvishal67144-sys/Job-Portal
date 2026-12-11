import Resume from "../models/Resume.js";
import User from "../models/User.js";

const cleanArray = (value) => Array.isArray(value) ? value : [];

export const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });
    res.json(resume || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const saveResume = async (req, res) => {
  try {
    if (req.user.role !== "user") {
      return res.status(403).json({ message: "Only job seeker accounts can create resumes" });
    }

    const payload = req.body || {};
    const data = {
      user: req.user._id,
      template: payload.template || "modern",
      themeColor: payload.themeColor || "#2563eb",
      font: payload.font || "Inter",
      personal: payload.personal || {},
      summary: payload.summary || "",
      education: cleanArray(payload.education),
      experience: cleanArray(payload.experience),
      projects: cleanArray(payload.projects),
      skills: cleanArray(payload.skills).filter(Boolean),
      certifications: cleanArray(payload.certifications),
      languages: cleanArray(payload.languages).filter(Boolean),
      achievements: cleanArray(payload.achievements).filter(Boolean),
      interests: cleanArray(payload.interests).filter(Boolean),
    };

    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      data,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // Keep basic contact data in the User document too, so job applications
    // and the existing profile page stay in sync with the resume builder.
    const user = await User.findById(req.user._id);
    if (user) {
      if (data.personal.fullName) user.name = data.personal.fullName;
      if (data.personal.phone !== undefined) user.phone = data.personal.phone;
      await user.save();
    }

    res.json({ message: "Resume saved successfully", resume });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteResume = async (req, res) => {
  try {
    await Resume.findOneAndDelete({ user: req.user._id });
    res.json({ message: "Resume deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
