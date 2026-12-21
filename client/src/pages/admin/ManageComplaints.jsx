import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import StatusBadge from "../../components/StatusBadge.jsx";

function Row({ c, onSaved }) {
  const [status, setStatus] = useState(c.status);
  const [resp, setResp] = useState(c.adminResponse || "");
  const [msg, setMsg] = useState("");
  const save = async () => {
    setMsg("");
    try { await api.put(`/admin/complaints/${c._id}`, { status, adminResponse: resp }); setMsg("Saved"); onSaved(); } catch (e) { setMsg(e.response?.data?.message || "Failed"); }
  };
  return (
    <li className="bg-white rounded-xl p-4 border border-brand/10 space-y-2">
      <p className="font-bold">{c.subject} <StatusBadge status={c.status} /></p>
      <p className="text-sm text-ink/70">By {c.customerId?.name} · {c.bookingId?.serviceId?.serviceName} · Provider: {c.bookingId?.providerId?.name}</p>
      <p className="text-sm">{c.description}</p>
      <textarea rows="2" placeholder="Response to customer" value={resp} onChange={(e) => setResp(e.target.value)} className="w-full border border-brand/20 rounded-lg px-3 py-2 text-sm" />
      <div className="flex flex-wrap items-center gap-3">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-brand/20 rounded-lg px-3 py-2 text-sm">
          <option value="OPEN">Open</option><option value="IN_REVIEW">In review</option><option value="RESOLVED">Resolved</option></select>
        <button onClick={save} className="bg-brand text-white font-bold text-sm px-4 py-2 rounded-lg">Save</button>
        {msg && <span role="status" className="text-sm text-brand">{msg}</span>}
      </div>
    </li>
  );
}

export default function ManageComplaints() {
  const [status, setStatus] = useState("OPEN");
  const [list, setList] = useState([]);
  const load = () => api.get("/admin/complaints", { params: status ? { status } : {} }).then((r) => setList(r.data.complaints));
  useEffect(() => { load(); }, [status]);
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Manage complaints</h1>
      <div className="mt-4 flex gap-2">{["OPEN", "IN_REVIEW", "RESOLVED", ""].map((s) => (
        <button key={s} onClick={() => setStatus(s)} className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${status === s ? "bg-brand text-white" : "bg-white"}`}>{s ? s.replace("_", " ") : "ALL"}</button>))}</div>
      {list.length === 0 && <p className="mt-6">No complaints here.</p>}
      <ul className="mt-6 space-y-3">{list.map((c) => <Row key={c._id + c.updatedAt} c={c} onSaved={load} />)}</ul>
    </div>
  );
}
