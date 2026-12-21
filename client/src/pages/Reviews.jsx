import { useEffect, useState } from "react";
import api from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Stars } from "../components/ReviewBox.jsx";

// Customer: reviews I wrote. Provider: reviews I received.
export default function Reviews() {
  const { user } = useAuth();
  const isProvider = user.role === "SERVICE_PROVIDER";
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get(isProvider ? `/providers/${user.id}/reviews` : "/reviews/mine").then((r) => setList(r.data.reviews)).finally(() => setLoading(false));
  }, [isProvider, user.id]);
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">{isProvider ? "Reviews about you" : "My reviews"}</h1>
      {loading && <p className="mt-6">Loading...</p>}
      {!loading && list.length === 0 && <p className="mt-6 bg-white p-8 rounded-2xl text-center">{isProvider ? "No reviews yet." : "You have not reviewed anything yet. Open a completed booking to leave a review."}</p>}
      <ul className="mt-6 space-y-3">{list.map((r) => (
        <li key={r._id} className="bg-white rounded-xl p-4 border border-brand/10">
          <div className="flex justify-between"><p className="font-bold">{isProvider ? r.customerId?.name : r.providerId?.name}</p><Stars value={r.rating} /></div>
          <p className="text-sm mt-1">{r.comment || "No comment"}</p><p className="text-xs text-ink/60 mt-1">{r.createdAt.slice(0, 10)}</p>
        </li>))}</ul>
    </div>
  );
}
