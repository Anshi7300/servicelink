import { useEffect, useState } from "react";
import api from "../../utils/api.js";
import ImageUpload from "../../components/ImageUpload.jsx";

export default function ManageCategories() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [msg, setMsg] = useState("");
  const load = () => api.get("/categories/admin/all").then((r) => setList(r.data.categories));
  useEffect(() => { load(); }, []);

  const run = async (fn) => { setMsg(""); try { await fn(); await load(); } catch (e) { setMsg(e.response?.data?.message || "Failed"); } };
  const add = (e) => { e.preventDefault(); run(async () => { await api.post("/categories", form); setForm({ name: "", description: "" }); }); };
  const toggle = (c) => run(() => api.put(`/categories/${c._id}`, { isActive: !c.isActive }));
  const remove = (c) => window.confirm(`Delete "${c.name}"?`) && run(() => api.delete(`/categories/${c._id}`));
  const input = "border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Manage categories</h1>
      <form onSubmit={add} className="mt-6 flex flex-col sm:flex-row gap-3">
        <input required className={input} placeholder="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={`${input} flex-1`} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="bg-marigold hover:bg-marigold-dark font-bold px-5 py-2 rounded-lg">Add category</button>
      </form>
      {msg && <p role="alert" className="mt-3 text-sm text-red-700">{msg}</p>}
      {list.length === 0 && <p className="mt-6">No categories yet. Add your first one above.</p>}
      <ul className="mt-6 space-y-3">
        {list.map((c) => (
          <li key={c._id} className="bg-white rounded-xl p-4 border border-brand/10 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]"><p className="font-bold">{c.name}</p><p className="text-sm text-ink/70">{c.description}</p></div>
            <span className={`text-xs font-bold px-2 py-1 rounded ${c.isActive ? "bg-brand-light text-brand" : "bg-gray-200"}`}>{c.isActive ? "Active" : "Inactive"}</span>
            <ImageUpload endpoint={`/categories/${c._id}/image`} currentUrl={c.image?.url} onDone={load} label="Image" />
            <button onClick={() => toggle(c)} className="text-sm text-brand font-medium">{c.isActive ? "Deactivate" : "Activate"}</button>
            <button onClick={() => remove(c)} className="text-sm text-red-600 font-medium">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
