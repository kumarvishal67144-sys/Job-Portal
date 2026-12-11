import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verifies JWT and attaches user to req
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

// Restricts route to admin role only
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "Admin access required" });
};

// Restricts route to company accounts only
export const companyOnly = (req, res, next) => {
  if (req.user && req.user.role === "company") {
    return next();
  }
  return res.status(403).json({ message: "Company access required" });
};

// Allows either an admin or a company account
export const companyOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === "admin" || req.user.role === "company")) {
    return next();
  }
  return res.status(403).json({ message: "Admin or company access required" });
};
