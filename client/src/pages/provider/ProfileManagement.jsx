import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import StatusBadge from "../../components/StatusBadge.jsx";

export default function ProfileManagement() {
  const [cats, setCats] = useState([]);
  const [status, setStatus] = useState("");
  const [f, setF] = useState({ description: "", experience: 0, qualifications: "", serviceAreas: "", serviceCategories: [] });
  const [msg, setMsg] = useState("");
  useEffect(() => {
    api.get("/categories").then((r) => setCats(r.data.categories));
    api.get("/providers/profile").then(({ data: { profile: p } }) => {
      if (!p) return;
      setStatus(p.verificationStatus);
      setF({ description: p.description || "", experience: p.experience || 0, qualifications: (p.qualifications || []).join(", "), serviceAreas: (p.serviceAreas || []).join(", "), serviceCategories: p.serviceCategories || [] });
    });
  }, []);
  const list = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);
  const toggleCat = (id) => setF({ ...f, serviceCategories: f.serviceCategories.includes(id) ? f.serviceCategories.filter((c) => c !== id) : [...f.serviceCategories, id] });
  const save = async (e) => {
    e.preventDefault(); setMsg("");
    try {
      const { data } = await api.put("/providers/profile", { ...f, experience: Number(f.experience), qualifications: list(f.qualifications), serviceAreas: list(f.serviceAreas) });
      setStatus(data.profile.verificationStatus); setMsg("Profile saved");
    } catch (err) { setMsg(err.response?.data?.message || "Could not save"); }
  };
  const input = "w-full border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">My profile {status && <StatusBadge status={status} />}</h1>
      {status === "PENDING" && <p className="mt-2 text-sm text-ink/70">Your profile is waiting for admin approval.</p>}
      <form onSubmit={save} className="mt-6 bg-white rounded-2xl p-6 border border-brand/10 space-y-4">
        <label className="block text-sm font-medium">About you<textarea rows="3" className={input} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <label className="block text-sm font-medium">Experience (years)<input type="number" min="0" className={input} value={f.experience} onChange={(e) => setF({ ...f, experience: e.target.value })} /></label>
        <label className="block text-sm font-medium">Qualifications (comma separated)<input className={input} value={f.qualifications} onChange={(e) => setF({ ...f, qualifications: e.target.value })} /></label>
        <label className="block text-sm font-medium">Service areas (comma separated)<input className={input} placeholder="Ghaziabad, Noida" value={f.serviceAreas} onChange={(e) => setF({ ...f, serviceAreas: e.target.value })} /></label>
        <fieldset><legend className="text-sm font-medium">Categories you work in</legend>
          <div className="mt-2 flex flex-wrap gap-3">{cats.map((c) => (
            <label key={c._id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.serviceCategories.includes(c._id)} onChange={() => toggleCat(c._id)} />{c.name}</label>
          ))}</div>
        </fieldset>
        {msg && <p role="status" className="text-sm font-medium text-brand">{msg}</p>}
        <button className="bg-brand hover:bg-brand-dark text-white font-bold px-6 py-2.5 rounded-lg">Save profile</button>
      </form>
    </div>
  );
}
