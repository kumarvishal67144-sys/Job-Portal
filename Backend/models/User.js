import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin", "company"], default: "user" },
    // Only set for role === "company": the Company this account belongs to
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", default: null },
    phone: { type: String, default: "" },
    resume: { type: String, default: "" }, // path to uploaded resume file
    resumeData: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
