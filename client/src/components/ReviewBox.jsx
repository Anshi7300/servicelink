import { useState } from "react";
import { Star } from "lucide-react";
import api from "../utils/api.js";

export const Stars = ({ value }) => (
  <span className="inline-flex" aria-label={`${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} className={n <= value ? "text-marigold fill-marigold" : "text-gray-300"} />)}
  </span>
);

// Shows the customer's review, or a form to write one (only rendered for COMPLETED bookings)
export default function ReviewBox({ bookingId, review, onDone }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");
  if (review) return <div className="mt-5 bg-white rounded-xl p-4 border border-brand/10"><p className="font-bold text-sm">Your review</p><Stars value={review.rating} /><p className="text-sm mt-1">{review.comment}</p></div>;
  const submit = async (e) => {
    e.preventDefault(); setMsg("");
    if (!rating) return setMsg("Please choose a rating");
    try { await api.post("/reviews", { bookingId, rating, comment }); onDone(); } catch (err) { setMsg(err.response?.data?.message || "Could not submit"); }
  };
  return (
    <form onSubmit={submit} className="mt-5 bg-white rounded-xl p-4 border border-brand/10 space-y-3">
      <p className="font-bold">How was the service?</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
            <Star size={28} className={n <= rating ? "text-marigold fill-marigold" : "text-gray-300"} /></button>))}
      </div>
      <textarea rows="2" placeholder="Write a short review (optional)" value={comment} onChange={(e) => setComment(e.target.value)} className="w-full border border-brand/20 rounded-lg px-3 py-2 text-sm" />
      {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      <button className="bg-brand hover:bg-brand-dark text-white font-bold text-sm px-5 py-2 rounded-lg">Submit review</button>
    </form>
  );
}
