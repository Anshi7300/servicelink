import { useEffect, useState } from "react";
import api from "../../utils/api.js";

export default function ManageServices() {
  const [list, setList] = useState([]);
  const load = () => api.get("/admin/services").then((r) => setList(r.data.services));
  useEffect(() => { load(); }, []);
  const toggle = async (s) => { await api.put(`/admin/services/${s._id}/status`, { isActive: !s.isActive }); load(); };
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">All services</h1>
      {list.length === 0 && <p className="mt-6">No services yet.</p>}
      <ul className="mt-6 space-y-2">{list.map((s) => (
        <li key={s._id} className="bg-white rounded-xl p-4 border border-brand/10 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]"><p className="font-bold">{s.serviceName}</p><p className="text-sm text-ink/70">{s.categoryId?.name} · {s.providerId?.name} · {s.pricingType === "FIXED" ? `₹${s.price}` : "Quote"}</p></div>
          <span className={`text-xs font-bold px-2 py-1 rounded ${s.isActive ? "bg-green-100 text-green-800" : "bg-gray-200"}`}>{s.isActive ? "Visible" : "Hidden"}</span>
          <button onClick={() => toggle(s)} className="text-sm text-brand font-medium">{s.isActive ? "Hide" : "Show"}</button>
        </li>))}</ul>
    </div>
  );
}
