import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  customerId: { type: ObjectId, ref: "User", required: true },
  bookingId: { type: ObjectId, ref: "Booking", required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ["OPEN", "IN_REVIEW", "RESOLVED"], default: "OPEN" },
  adminResponse: String,
}, { timestamps: true });
export default mongoose.model("Complaint", schema);
