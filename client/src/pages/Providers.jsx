import { useEffect, useState } from "react";
import api from "../utils/api.js";
import ProviderCard from "../components/ProviderCard.jsx";

export default function Providers() {
  const [form, setForm] = useState({ location: "", rating: "" });
  const [applied, setApplied] = useState(form);
  const [data, setData] = useState({ providers: [], total: 0 });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    api.get("/providers", { params: Object.fromEntries(Object.entries(applied).filter(([, v]) => v)) })
      .then((r) => setData(r.data)).finally(() => setLoading(false));
  }, [applied]);
  const input = "border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Verified professionals</h1>
      <form onSubmit={(e) => { e.preventDefault(); setApplied(form); }} className="mt-5 flex flex-wrap gap-3">
        <input className={input} placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <select className={input} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
          <option value="">Any rating</option><option value="4">4 and above</option><option value="3">3 and above</option>
        </select>
        <button className="bg-brand text-white font-bold px-5 py-2 rounded-lg">Search</button>
      </form>
      <p className="mt-4 text-sm text-ink/70">{loading ? "Loading..." : `${data.total} providers`}</p>
      {!loading && data.providers.length === 0 && <p className="mt-6 bg-white p-8 rounded-2xl text-center">No providers found.</p>}
      <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{data.providers.map((p) => <ProviderCard key={p.id} p={p} />)}</div>
    </div>
  );
}
