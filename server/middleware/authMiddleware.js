import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Checks the cookie, loads the user, blocks if not logged in or deactivated
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) { res.status(401); throw new Error("Not logged in"); }
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || !user.isActive) { res.status(401); throw new Error("Account not found or deactivated"); }
    req.user = user;
    next();
  } catch (err) {
    if (res.statusCode === 200) res.status(401);
    next(err);
  }
};
