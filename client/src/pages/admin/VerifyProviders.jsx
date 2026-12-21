import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import StatusBadge from "../../components/StatusBadge.jsx";

export default function VerifyProviders() {
  const [status, setStatus] = useState("PENDING");
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");
  const load = () => api.get("/admin/providers", { params: status ? { status } : {} }).then((r) => setList(r.data.providers));
  useEffect(() => { load(); }, [status]);
  const decide = async (id, s) => {
    setMsg("");
    try { await api.put(`/admin/providers/${id}/verification`, { status: s }); load(); } catch (e) { setMsg(e.response?.data?.message || "Failed"); }
  };
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Provider verification</h1>
      <div className="mt-4 flex gap-2">{["PENDING", "APPROVED", "REJECTED", ""].map((s) => (
        <button key={s} onClick={() => setStatus(s)} className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${status === s ? "bg-brand text-white" : "bg-white"}`}>{s || "ALL"}</button>))}</div>
      {msg && <p role="alert" className="mt-3 text-sm text-red-700">{msg}</p>}
      {list.length === 0 && <p className="mt-6">No providers in this list.</p>}
      <ul className="mt-6 space-y-3">{list.map((p) => (
        <li key={p._id} className="bg-white rounded-xl p-4 border border-brand/10">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]"><p className="font-bold">{p.userId?.name} <StatusBadge status={p.verificationStatus} /></p>
              <p className="text-sm text-ink/70">{p.userId?.email} · {p.experience} yrs · {p.serviceAreas?.join(", ") || "No areas"}</p>
              <p className="text-sm">{p.description || "No description"}</p></div>
            {p.verificationStatus !== "APPROVED" && <button onClick={() => decide(p._id, "APPROVED")} className="bg-brand text-white text-sm font-bold px-4 py-2 rounded-lg">Approve</button>}
            {p.verificationStatus !== "REJECTED" && <button onClick={() => decide(p._id, "REJECTED")} className="bg-red-600 text-white text-sm font-bold px-4 py-2 rounded-lg">Reject</button>}
          </div>
        </li>))}</ul>
    </div>
  );
}
