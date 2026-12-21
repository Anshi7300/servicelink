import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  phone: { type: String, trim: true },
  role: { type: String, enum: ["ADMIN", "CUSTOMER", "SERVICE_PROVIDER"], default: "CUSTOMER" },
  profileImage: { url: String, publicId: String },
  address: { type: String, trim: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Hash password before saving (only when it changed)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
userSchema.methods.matchPassword = function (plain) { return bcrypt.compare(plain, this.password); };

export default mongoose.model("User", userSchema);
