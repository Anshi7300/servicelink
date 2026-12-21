import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import StatusBadge from "../../components/StatusBadge.jsx";

const STATUSES = ["", "PENDING", "QUOTE_SENT", "ACCEPTED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "REJECTED", "CANCELLED"];
export default function ManageBookings() {
  const [status, setStatus] = useState("");
  const [list, setList] = useState([]);
  useEffect(() => { api.get("/admin/bookings", { params: status ? { status } : {} }).then((r) => setList(r.data.bookings)); }, [status]);
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">All bookings</h1>
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="mt-4 border border-brand/20 rounded-lg px-3 py-2 text-sm">
        {STATUSES.map((s) => <option key={s} value={s}>{s ? s.replace("_", " ") : "All statuses"}</option>)}</select>
      {list.length === 0 && <p className="mt-6">No bookings found.</p>}
      <div className="mt-6 overflow-x-auto"><table className="w-full bg-white rounded-2xl border border-brand/10 text-sm">
        <thead><tr className="text-left"><th className="p-3">Service</th><th className="p-3">Customer</th><th className="p-3">Provider</th><th className="p-3">Date</th><th className="p-3">Status</th></tr></thead>
        <tbody>{list.map((b) => <tr key={b._id} className="border-t"><td className="p-3">{b.serviceId?.serviceName}</td><td className="p-3">{b.customerId?.name}</td><td className="p-3">{b.providerId?.name}</td><td className="p-3">{b.bookingDate.slice(0, 10)}</td><td className="p-3"><StatusBadge status={b.status} /></td></tr>)}</tbody>
      </table></div>
    </div>
  );
}
