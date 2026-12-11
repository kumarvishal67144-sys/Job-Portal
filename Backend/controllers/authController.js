import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Company from "../models/Company.js";
import generateToken from "../utils/generateToken.js";

// Shape of the user object returned to the frontend (never includes the password)
const userPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  company: user.company || null,
});

// Works out which field caused a MongoDB duplicate-key (E11000) error.
// Real MongoDB sets keyPattern/keyValue; otherwise fall back to the index name in the message.
const duplicateField = (err) => {
  const fromError = Object.keys(err.keyPattern || err.keyValue || {})[0];
  if (fromError) return fromError;
  const match = /index:\s+(\w+?)_-?\d/.exec(err.message || "");
  return match ? match[1] : null;
};

// @route POST /api/auth/register
//
// Job seeker:  { name, email, password }
// Company:     { accountType: "company", name, email, password, companyName,
//                companyDescription?, companyLocation?, companyWebsite? }
//   `name` is the contact person; the Company record is created together with
//   the login account, so a company can start releasing jobs straight away.
export const registerUser = async (req, res) => {
  let createdCompanyId = null;
  let step = "validating"; // which database write we're on, for accurate error messages
  try {
    const {
      name,
      email,
      password,
      role,
      accountType,
      companyName,
      companyDescription,
      companyLocation,
      companyWebsite,
      phone,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const isCompany = accountType === "company";
    if (isCompany && !companyName?.trim()) {
      return res.status(400).json({ message: "Company name is required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user id up front so the Company can reference it (createdBy)
    // and the User can reference the Company, without needing a transaction.
    const userId = new mongoose.Types.ObjectId();

    let companyId = null;
    if (isCompany) {
      step = "company";
      const company = await Company.create({
        name: companyName.trim(),
        description: companyDescription || "",
        location: companyLocation || "",
        website: companyWebsite || "",
        createdBy: userId,
      });
      companyId = company._id;
      createdCompanyId = company._id;
    }

    // role only allowed as "admin" if explicitly requested (e.g. internal admin signup flow)
    const userRole = isCompany ? "company" : role === "admin" ? "admin" : "user";

    step = "user";
    const user = await User.create({
      _id: userId,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: userRole,
      company: companyId,
      phone: phone || "",
    });

    // The user now exists and owns the company, so nothing below may roll it back
    createdCompanyId = null;

    const token = generateToken(user._id, user.role);
    res.status(201).json({ token, user: userPayload(user) });
  } catch (err) {
    // Don't leave an orphan company behind if the user couldn't be created
    if (createdCompanyId) {
      await Company.findByIdAndDelete(createdCompanyId).catch(() => {});
    }
    if (err.code === 11000) {
      const field = duplicateField(err);
      // Always print the real cause in the server terminal
      console.error(`[register] duplicate key while saving ${step} (field: ${field}):`, err.message);

      if (step === "user" && field === "email") {
        return res.status(400).json({ message: "Email is already registered" });
      }
      if (step === "company" && field === "name") {
        return res.status(400).json({
          message: `A company named "${req.body.companyName}" is already registered. Please use a different company name.`,
        });
      }
      // Anything else means the database has a unique index the app doesn't expect
      const collection = step === "company" ? "companies" : "users";
      const which = field ? `the "${field}" value` : "a value";
      return res.status(500).json({
        message: `Registration failed: the database rejected this ${step} because ${which} is a duplicate (probably a leftover unique index on the "${collection}" collection). See the server terminal for the exact index.`,
      });
    }
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/auth/login  (job seekers, companies and admins all log in here)
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id, user.role);
    res.json({ token, user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ user: req.user });
};
