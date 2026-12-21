import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  customerId: { type: ObjectId, ref: "User", required: true },
  providerId: { type: ObjectId, ref: "User", required: true },
  bookingId: { type: ObjectId, ref: "Booking", required: true, unique: true }, // one review per booking
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: String,
}, { timestamps: { createdAt: true, updatedAt: false } });
export default mongoose.model("Review", schema);
