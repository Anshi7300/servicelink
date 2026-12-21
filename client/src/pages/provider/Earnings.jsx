import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import StatCard from "../../components/StatCard.jsx";

export default function Earnings() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get("/bookings/provider-bookings", { params: { status: "COMPLETED" } }).then((r) => setList(r.data.bookings)); }, []);
  const total = list.reduce((s, b) => s + (b.finalPrice || 0), 0);
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Earnings</h1>
      <p className="text-sm text-ink/70 mt-1">Estimated from completed bookings. Customers pay you directly after the service.</p>
      <div className="mt-5 grid grid-cols-2 gap-4"><StatCard label="Estimated earnings" value={total} prefix="₹" /><StatCard label="Completed services" value={list.length} /></div>
      {list.length === 0 && <p className="mt-6">No completed bookings yet.</p>}
      <ul className="mt-6 space-y-2">{list.map((b) => (
        <li key={b._id} className="bg-white rounded-xl p-4 border border-brand/10 flex justify-between"><span>{b.serviceId?.serviceName} · {b.customerId?.name} · {b.bookingDate.slice(0, 10)}</span><b>₹{b.finalPrice}</b></li>))}</ul>
    </div>
  );
}
