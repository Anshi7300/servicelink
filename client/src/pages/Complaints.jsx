import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../utils/api.js";
import StatusBadge from "../components/StatusBadge.jsx";

export default function Complaints() {
  const [params] = useSearchParams();
  const [list, setList] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [f, setF] = useState({ bookingId: params.get("booking") || "", subject: "", description: "" });
  const [msg, setMsg] = useState("");
  const load = () => api.get("/complaints/my-complaints").then((r) => setList(r.data.complaints));
  useEffect(() => { load(); api.get("/bookings/my-bookings").then((r) => setBookings(r.data.bookings)); }, []);
  const submit = async (e) => {
    e.preventDefault(); setMsg("");
    try { await api.post("/complaints", f); setF({ bookingId: "", subject: "", description: "" }); setMsg("Complaint submitted"); load(); }
    catch (err) { setMsg(err.response?.data?.message || "Could not submit"); }
  };
  const input = "w-full border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Complaints</h1>
      <form onSubmit={submit} className="mt-6 bg-white rounded-2xl p-5 border border-brand/10 space-y-3">
        <select required className={input} value={f.bookingId} onChange={(e) => setF({ ...f, bookingId: e.target.value })}>
          <option value="">Choose the booking</option>
          {bookings.map((b) => <option key={b._id} value={b._id}>{b.serviceId?.serviceName} · {b.bookingDate.slice(0, 10)} · {b.status}</option>)}
        </select>
        <input required className={input} placeholder="Subject" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} />
        <textarea required rows="3" className={input} placeholder="What went wrong?" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        {msg && <p role="status" className="text-sm font-medium text-brand">{msg}</p>}
        <button className="bg-brand hover:bg-brand-dark text-white font-bold px-5 py-2 rounded-lg">Submit complaint</button>
      </form>
      {list.length === 0 && <p className="mt-6">No complaints raised.</p>}
      <ul className="mt-6 space-y-3">{list.map((c) => (
        <li key={c._id} className="bg-white rounded-xl p-4 border border-brand/10">
          <p className="font-bold">{c.subject} <StatusBadge status={c.status} /></p>
          <p className="text-sm text-ink/70">{c.bookingId?.serviceId?.serviceName}</p><p className="text-sm mt-1">{c.description}</p>
          {c.adminResponse && <p className="mt-2 text-sm bg-brand-light p-3 rounded-lg"><b>Admin:</b> {c.adminResponse}</p>}
        </li>))}</ul>
    </div>
  );
}
