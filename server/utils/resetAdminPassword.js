import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
dotenv.config();

// Sets a new password for the admin account. The new password comes from ADMIN_PASSWORD in .env
await mongoose.connect(process.env.MONGO_URI);
const admin = await User.findOne({ role: "ADMIN" });
if (!admin) { console.log("No admin found. Run npm run seed first."); process.exit(1); }
admin.password = process.env.ADMIN_PASSWORD; // hashed automatically on save
await admin.save();
console.log(`Password updated for ${admin.email}`);
process.exit(0);