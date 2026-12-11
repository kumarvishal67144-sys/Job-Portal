import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    template: { type: String, default: "modern" },
    themeColor: { type: String, default: "#2563eb" },
    font: { type: String, default: "Inter" },
    personal: {
      fullName: { type: String, default: "" },
      headline: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      website: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
    },
    summary: { type: String, default: "" },
    education: [{
      institution: { type: String, default: "" },
      degree: { type: String, default: "" },
      start: { type: String, default: "" },
      end: { type: String, default: "" },
      description: { type: String, default: "" },
    }],
    experience: [{
      company: { type: String, default: "" },
      role: { type: String, default: "" },
      start: { type: String, default: "" },
      end: { type: String, default: "" },
      description: { type: String, default: "" },
    }],
    projects: [{
      name: { type: String, default: "" },
      link: { type: String, default: "" },
      description: { type: String, default: "" },
    }],
    skills: [{ type: String }],
    certifications: [{
      name: { type: String, default: "" },
      issuer: { type: String, default: "" },
      year: { type: String, default: "" },
      link: { type: String, default: "" },
    }],
    languages: [{ type: String }],
    achievements: [{ type: String }],
    interests: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema);
