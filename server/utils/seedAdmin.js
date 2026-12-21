import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
dotenv.config();

// Run once: npm run seed   (change email/password in .env first)
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL || "admin@servicelink.com";
if (await User.findOne({ email })) console.log("Admin already exists");
else {
  await User.create({ name: "Admin", email, password: process.env.ADMIN_PASSWORD || "Admin@123", role: "ADMIN" });
  console.log(`Admin created: ${email}`);
}
process.exit(0);
