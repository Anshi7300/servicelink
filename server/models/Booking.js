import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  customerId: { type: ObjectId, ref: "User", required: true },
  providerId: { type: ObjectId, ref: "User", required: true },
  serviceId: { type: ObjectId, ref: "Service", required: true },
  categoryId: { type: ObjectId, ref: "Category", required: true },
  bookingDate: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  address: String,
  categorySpecificDetails: { type: Object, default: {} }, // dynamic form data
  customerRequirements: String,
  bookingType: { type: String, enum: ["FIXED", "QUOTE"], required: true },
  quotedPrice: Number,
  finalPrice: Number,
  status: {
    type: String,
    enum: ["PENDING", "QUOTE_SENT", "ACCEPTED", "REJECTED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
    default: "PENDING",
  },
  // Payment is display-only for now: no real online payment
  paymentMethod: { type: String, enum: ["PAY_AFTER_SERVICE"], default: "PAY_AFTER_SERVICE" },
  completionOTPHash: { type: String, select: false },
  otpExpiry: Date,
}, { timestamps: true });
schema.index({ providerId: 1, bookingDate: 1, timeSlot: 1 });
export default mongoose.model("Booking", schema);
