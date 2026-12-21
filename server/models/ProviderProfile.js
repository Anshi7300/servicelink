import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  userId: { type: ObjectId, ref: "User", required: true, unique: true },
  description: String,
  experience: { type: Number, default: 0 }, // years
  qualifications: [String],
  serviceCategories: [{ type: ObjectId, ref: "Category" }],
  serviceAreas: [String],
  verificationStatus: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
  verificationDocuments: [{ url: String, publicId: String }],
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
}, { timestamps: true });
schema.index({ verificationStatus: 1, serviceAreas: 1 });

export default mongoose.model("ProviderProfile", schema);
