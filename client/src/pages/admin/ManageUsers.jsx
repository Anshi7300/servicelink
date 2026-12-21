import { useEffect, useState } from "react";
import api from "../../utils/api.js";

export default function ManageUsers() {
  const [role, setRole] = useState("CUSTOMER");
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");
  const load = () => api.get("/admin/users", { params: { role } }).then((r) => setUsers(r.data.users));
  useEffect(() => { load(); }, [role]);
  const toggle = async (u) => {
    if (!window.confirm(`${u.isActive ? "Deactivate" : "Activate"} ${u.name}?`)) return;
    setMsg("");
    try { await api.put(`/admin/users/${u._id}/status`, { isActive: !u.isActive }); load(); } catch (e) { setMsg(e.response?.data?.message || "Failed"); }
  };
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Manage users</h1>
      <div className="mt-4 flex gap-2">{["CUSTOMER", "SERVICE_PROVIDER"].map((r) => (
        <button key={r} onClick={() => setRole(r)} className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${role === r ? "bg-brand text-white" : "bg-white"}`}>{r === "CUSTOMER" ? "Customers" : "Providers"}</button>))}</div>
      {msg && <p role="alert" className="mt-3 text-sm text-red-700">{msg}</p>}
      {users.length === 0 && <p className="mt-6">No users found.</p>}
      <ul className="mt-6 space-y-3">{users.map((u) => (
        <li key={u._id} className="bg-white rounded-xl p-4 border border-brand/10 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]"><p className="font-bold">{u.name}</p><p className="text-sm text-ink/70">{u.email} {u.phone && `· ${u.phone}`}</p></div>
          <span className={`text-xs font-bold px-2 py-1 rounded ${u.isActive ? "bg-green-100 text-green-800" : "bg-gray-200"}`}>{u.isActive ? "Active" : "Deactivated"}</span>
          <button onClick={() => toggle(u)} className="text-sm text-brand font-medium">{u.isActive ? "Deactivate" : "Activate"}</button>
        </li>))}</ul>
    </div>
  );
}
