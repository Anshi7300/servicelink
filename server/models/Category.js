import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: String,
  image: { url: String, publicId: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
export default mongoose.model("Category", schema);
