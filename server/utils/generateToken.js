import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import jwt from "jsonwebtoken";

// Creates a JWT and stores it in an HttpOnly cookie (JS in browser cannot read it)
export default function sendToken(res, userId) {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", // "none" needed when frontend and backend are on different domains
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}
