import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Star } from "lucide-react";
import api from "../utils/api.js";
import { Stars } from "../components/ReviewBox.jsx";

export default function ProviderProfile() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const [reviews, setReviews] = useState([]);
  useEffect(() => { api.get(`/providers/${id}`).then((r) => setD(r.data)).catch(() => setError("Provider not found")); }, [id]);
  useEffect(() => { api.get(`/providers/${id}/reviews`).then((r) => setReviews(r.data.reviews)); }, [id]);
  if (error) return <p className="p-10 text-center">{error}</p>;
  if (!d) return <p className="p-10 text-center">Loading...</p>;
  const { provider: p, services, availability } = d;
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl p-6 border border-brand/10">
        {p.profileImage?.url && <img src={p.profileImage.url} alt="" className="w-20 h-20 rounded-full object-cover mb-3" />}
        <h1 className="text-3xl font-bold">{p.name}</h1>
        <p className="mt-1 flex items-center gap-2 text-sm"><Star size={15} className="text-marigold fill-marigold" />{p.averageRating || "New"} ({p.totalReviews} reviews) · {p.experience} years experience</p>
        <p className="mt-4">{p.description || "No description added yet."}</p>
        {p.qualifications?.length > 0 && <p className="mt-3 text-sm"><b>Qualifications:</b> {p.qualifications.join(", ")}</p>}
        <p className="mt-1 text-sm"><b>Service areas:</b> {p.serviceAreas?.join(", ") || "Not set"}</p>
        <p className="mt-1 text-sm"><b>Available:</b> {availability?.availableDays?.join(", ") || "Not set"} {availability?.timeSlots?.length ? `· ${availability.timeSlots.join(", ")}` : ""}</p>
      </div>
      <h2 className="mt-8 text-2xl font-bold">Services offered</h2>
      {services.length === 0 && <p className="mt-3">No services listed yet.</p>}
      <ul className="mt-4 space-y-3">
        {services.map((s) => (
          <li key={s._id} className="bg-white rounded-xl p-4 border border-brand/10 flex justify-between gap-3">
            <div><p className="font-bold">{s.serviceName}</p><p className="text-sm text-ink/70">{s.categoryId?.name}</p></div>
            <p className="font-display font-bold">{s.pricingType === "FIXED" ? `₹${s.price}` : "Quote"}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 text-2xl font-bold">Reviews</h2>
      {reviews.length === 0 && <p className="mt-3">No reviews yet.</p>}
      <ul className="mt-4 space-y-3">{reviews.map((r) => (
        <li key={r._id} className="bg-white rounded-xl p-4 border border-brand/10"><div className="flex justify-between"><p className="font-bold">{r.customerId?.name}</p><Stars value={r.rating} /></div><p className="text-sm mt-1">{r.comment}</p></li>))}</ul>
    </div>
  );
}
