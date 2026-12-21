import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../utils/api.js";
import ServiceCard from "../components/ServiceCard.jsx";

export default function Services() {
  const [params] = useSearchParams();
  const empty = { search: params.get("search") || "", category: params.get("category") || "", location: params.get("location") || "", minPrice: "", maxPrice: "", rating: "" };
  const [form, setForm] = useState(empty);
  const [applied, setApplied] = useState(empty); // filters are sent only when "Apply" is clicked
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ services: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data.categories)); }, []);
  useEffect(() => {
    setLoading(true); setError("");
    const query = Object.fromEntries(Object.entries({ ...applied, page }).filter(([, v]) => v !== ""));
    api.get("/services", { params: query }).then((r) => setData(r.data)).catch(() => setError("Could not load services. Is the backend running?")).finally(() => setLoading(false));
  }, [applied, page]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const apply = (e) => { e.preventDefault(); setPage(1); setApplied(form); };
  const reset = () => { setForm(empty); setApplied(empty); setPage(1); };
  const field = "w-full border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid lg:grid-cols-4 gap-8">
      <form onSubmit={apply} className="lg:col-span-1 bg-white rounded-2xl p-5 border border-brand/10 space-y-3 h-fit">
        <h2 className="font-bold text-lg">Find a service</h2>
        <input className={field} placeholder="Search e.g. plumber" value={form.search} onChange={set("search")} />
        <select className={field} value={form.category} onChange={set("category")}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input className={field} placeholder="Location e.g. Ghaziabad" value={form.location} onChange={set("location")} />
        <div className="flex gap-2">
          <input type="number" min="0" className={field} placeholder="Min ₹" value={form.minPrice} onChange={set("minPrice")} />
          <input type="number" min="0" className={field} placeholder="Max ₹" value={form.maxPrice} onChange={set("maxPrice")} />
        </div>
        <select className={field} value={form.rating} onChange={set("rating")}>
          <option value="">Any rating</option><option value="4.5">4.5 and above</option><option value="4">4 and above</option><option value="3">3 and above</option>
        </select>
        <button className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-2 rounded-lg">Apply filters</button>
        <button type="button" onClick={reset} className="w-full text-sm text-brand font-medium">Clear all</button>
      </form>

      <section className="lg:col-span-3">
        <h1 className="text-3xl font-bold">Services near you</h1>
        <p className="text-sm text-ink/70 mt-1">{loading ? "Loading..." : `${data.total} services found`}</p>
        {error && <p role="alert" className="mt-4 bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</p>}
        {!loading && !error && data.services.length === 0 && (
          <p className="mt-8 bg-white p-8 rounded-2xl text-center">No services match these filters. Try clearing some filters.</p>
        )}
        <div className="mt-6 grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {data.services.map((s) => <ServiceCard key={s._id} service={s} />)}
        </div>
        {data.pages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-4 text-sm">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-4 py-2 rounded-lg bg-white border disabled:opacity-40">Previous</button>
            <span>Page {page} of {data.pages}</span>
            <button disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="px-4 py-2 rounded-lg bg-white border disabled:opacity-40">Next</button>
          </div>
        )}
      </section>
    </div>
  );
}
