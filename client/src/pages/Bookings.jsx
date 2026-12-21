import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const STATUSES = ["", "PENDING", "QUOTE_SENT", "ACCEPTED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "REJECTED", "CANCELLED"];

export default function Bookings() {
  const { user } = useAuth();
  const isProvider = user.role === "SERVICE_PROVIDER";
  const [status, setStatus] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    api.get(isProvider ? "/bookings/provider-bookings" : "/bookings/my-bookings", { params: status ? { status } : {} })
      .then((r) => setList(r.data.bookings)).finally(() => setLoading(false));
  }, [status, isProvider]);
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">{isProvider ? "Booking requests" : "My bookings"}</h1>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-4 border border-brand/20 rounded-lg px-3 py-2 text-sm" aria-label="Filter by status">
        {STATUSES.map((s) => <option key={s} value={s}>{s ? s.replace("_", " ") : "All statuses"}</option>)}
      </select>
      {loading && <p className="mt-6">Loading...</p>}
      {!loading && list.length === 0 && <p className="mt-6 bg-white p-8 rounded-2xl text-center">No bookings yet.</p>}
      <ul className="mt-6 space-y-3">{list.map((b) => (
        <li key={b._id}><Link to={`/bookings/${b._id}`} className="bg-white rounded-xl p-4 border border-brand/10 hover:border-brand flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]"><p className="font-bold">{b.serviceId?.serviceName}</p>
            <p className="text-sm text-ink/70">{isProvider ? b.customerId?.name : b.providerId?.name} · {b.bookingDate.slice(0, 10)} · {b.timeSlot}</p></div>
          <StatusBadge status={b.status} />
        </Link></li>))}</ul>
    </div>
  );
}
