import mongoose from "mongoose";
const schema = new mongoose.Schema({
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  availableDays: [{ type: String, enum: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] }],
  timeSlots: [String], // e.g. "10:00-11:00"
  unavailableDates: [Date],
});
export default mongoose.model("Availability", schema);
