import User from "../models/User.js";
import ProviderProfile from "../models/ProviderProfile.js";
import sendToken from "../utils/generateToken.js";

const safeUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, phone: u.phone });

// POST /api/auth/register  (public)  ADMIN role is never allowed here
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;
    if (!name || !email || !password) { res.status(400); throw new Error("Name, email and password are required"); }
    if (password.length < 6) { res.status(400); throw new Error("Password must be at least 6 characters"); }
    const safeRole = role === "SERVICE_PROVIDER" ? "SERVICE_PROVIDER" : "CUSTOMER";
    if (await User.findOne({ email })) { res.status(409); throw new Error("Email already registered"); }

    const user = await User.create({ name, email, password, phone, role: safeRole });
    if (safeRole === "SERVICE_PROVIDER") await ProviderProfile.create({ userId: user._id }); // starts as PENDING
    sendToken(res, user._id);
    res.status(201).json({ success: true, user: safeUser(user) });
  } catch (err) { next(err); }
};

// POST /api/auth/login  (public)
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error("Invalid email or password"); }
    if (!user.isActive) { res.status(403); throw new Error("Your account is deactivated"); }
    sendToken(res, user._id);
    res.json({ success: true, user: safeUser(user) });
  } catch (err) { next(err); }
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0), sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", secure: process.env.NODE_ENV === "production" });
  res.json({ success: true, message: "Logged out" });
};

// GET /api/auth/me  (logged in)
export const getMe = (req, res) => res.json({ success: true, user: safeUser(req.user) });
