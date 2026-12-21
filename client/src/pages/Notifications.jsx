import { useEffect, useState } from "react";
import api from "../utils/api.js";

export default function Notifications() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => api.get("/notifications").then((r) => setList(r.data.notifications)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const read = async (n) => { if (!n.isRead) { await api.put(`/notifications/${n._id}/read`); load(); } };
  const readAll = async () => { await api.put("/notifications/read-all"); load(); };
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifications</h1>
        {list.some((n) => !n.isRead) && <button onClick={readAll} className="text-sm text-brand font-medium">Mark all as read</button>}
      </div>
      {loading && <p className="mt-6">Loading...</p>}
      {!loading && list.length === 0 && <p className="mt-6 bg-white p-8 rounded-2xl text-center">You are all caught up.</p>}
      <ul className="mt-6 space-y-2">{list.map((n) => (
        <li key={n._id}><button onClick={() => read(n)} className={`w-full text-left rounded-xl p-4 border ${n.isRead ? "bg-white border-brand/10" : "bg-brand-light border-brand"}`}>
          <p className="font-bold text-sm">{n.title} {!n.isRead && <span className="ml-1 text-xs bg-marigold px-2 rounded">New</span>}</p>
          <p className="text-sm">{n.message}</p><p className="text-xs text-ink/60 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
        </button></li>))}</ul>
    </div>
  );
}
