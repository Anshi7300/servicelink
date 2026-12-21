import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  categoryId: { type: ObjectId, ref: "Category", required: true },
  providerId: { type: ObjectId, ref: "User", required: true },
  serviceName: { type: String, required: true, trim: true },
  description: String,
  pricingType: { type: String, enum: ["FIXED", "QUOTE"], required: true },
  price: { type: Number, min: 0 }, // only for FIXED
  estimatedDuration: String,
  image: { url: String, publicId: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
schema.index({ serviceName: "text", description: "text" });
export default mongoose.model("Service", schema);
