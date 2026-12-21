import mongoose from "mongoose";
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: String,
  message: String,
  type: { type: String, enum: ["BOOKING", "ACCOUNT", "COMPLAINT", "REVIEW"], default: "BOOKING" },
  isRead: { type: Boolean, default: false },
}, { timestamps: { createdAt: true, updatedAt: false } });
export default mongoose.model("Notification", schema);
