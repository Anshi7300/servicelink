import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import ImageUpload from "../../components/ImageUpload.jsx";

const blank = { categoryId: "", serviceName: "", description: "", pricingType: "FIXED", price: "", estimatedDuration: "" };

export default function MyServices() {
  const [list, setList] = useState([]);
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState("");
  const load = () => api.get("/services/mine").then((r) => setList(r.data.services));
  useEffect(() => { load(); api.get("/categories").then((r) => setCats(r.data.categories)); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const run = async (fn) => { setMsg(""); try { await fn(); await load(); } catch (e) { setMsg(e.response?.data?.message || "Failed"); } };
  const add = (e) => { e.preventDefault(); run(async () => { await api.post("/services", form); setForm(blank); }); };
  const toggle = (s) => run(() => api.put(`/services/${s._id}`, { isActive: !s.isActive }));
  const remove = (s) => window.confirm(`Delete "${s.serviceName}"?`) && run(() => api.delete(`/services/${s._id}`));
  const input = "w-full border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">My services</h1>
      <p className="text-sm text-ink/70 mt-1">Customers see your services only after the admin approves your profile.</p>
      <form onSubmit={add} className="mt-6 bg-white rounded-2xl p-5 border border-brand/10 grid sm:grid-cols-2 gap-3">
        <select required className={input} value={form.categoryId} onChange={set("categoryId")}>
          <option value="">Choose category</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input required className={input} placeholder="Service name" value={form.serviceName} onChange={set("serviceName")} />
        <select className={input} value={form.pricingType} onChange={set("pricingType")}>
          <option value="FIXED">Fixed price</option><option value="QUOTE">Request and quotation</option>
        </select>
        {form.pricingType === "FIXED" ? <input type="number" min="1" required className={input} placeholder="Price in ₹" value={form.price} onChange={set("price")} /> : <p className="text-sm self-center text-ink/70">Price will be sent as a quote per request.</p>}
        <input className={input} placeholder="Estimated duration e.g. 2 hours" value={form.estimatedDuration} onChange={set("estimatedDuration")} />
        <input className={input} placeholder="Short description" value={form.description} onChange={set("description")} />
        <button className="sm:col-span-2 bg-brand hover:bg-brand-dark text-white font-bold py-2 rounded-lg">Add service</button>
      </form>
      {msg && <p role="alert" className="mt-3 text-sm text-red-700">{msg}</p>}
      {list.length === 0 && <p className="mt-6">You have not added any services yet.</p>}
      <ul className="mt-6 space-y-3">
        {list.map((s) => (
          <li key={s._id} className="bg-white rounded-xl p-4 border border-brand/10 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]"><p className="font-bold">{s.serviceName}</p><p className="text-sm text-ink/70">{s.categoryId?.name} · {s.pricingType === "FIXED" ? `₹${s.price}` : "Quote"}</p></div>
            <ImageUpload endpoint={`/services/${s._id}/image`} currentUrl={s.image?.url} onDone={load} label="Image" />
            <button onClick={() => toggle(s)} className="text-sm text-brand font-medium">{s.isActive ? "Hide" : "Show"}</button>
            <button onClick={() => remove(s)} className="text-sm text-red-600 font-medium">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
