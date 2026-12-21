import { useEffect, useState } from "react";
import api from "../../utils/api.js";

// Simple bar: width is relative to the biggest value
const Bars = ({ rows, label, value }) => {
  const max = Math.max(1, ...rows.map((r) => r[value]));
  return <ul className="mt-3 space-y-2">{rows.map((r) => (
    <li key={r[label]} className="text-sm"><div className="flex justify-between"><span>{r[label]}</span><b>{r[value]}</b></div>
      <div className="h-2 bg-brand-light rounded"><div className="h-2 bg-brand rounded" style={{ width: `${(r[value] / max) * 100}%` }} /></div></li>))}</ul>;
};

export default function Reports() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/admin/reports").then((r) => setD(r.data)); }, []);
  if (!d) return <p className="p-10 text-center">Loading...</p>;
  const card = "bg-white rounded-2xl p-5 border border-brand/10";
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Reports and analytics</h1>
      <div className="mt-6 grid md:grid-cols-2 gap-5">
        <section className={card}><h2 className="font-bold">Bookings by status</h2>
          {Object.keys(d.byStatus).length ? <Bars rows={Object.entries(d.byStatus).map(([name, count]) => ({ name: name.replace("_", " "), count }))} label="name" value="count" /> : <p className="mt-3 text-sm">No data yet.</p>}</section>
        <section className={card}><h2 className="font-bold">Bookings by category</h2>
          {d.byCategory.length ? <Bars rows={d.byCategory.map((c) => ({ name: c.name || "Unknown", count: c.bookings }))} label="name" value="count" /> : <p className="mt-3 text-sm">No data yet.</p>}</section>
        <section className={`${card} md:col-span-2`}><h2 className="font-bold">Top providers (completed services)</h2>
          {d.topProviders.length === 0 && <p className="mt-3 text-sm">No completed bookings yet.</p>}
          <ul className="mt-3 divide-y">{d.topProviders.map((p) => <li key={p.name} className="py-2 flex justify-between text-sm"><span>{p.name}</span><span>{p.completed} completed · ₹{p.earnings}</span></li>)}</ul></section>
      </div>
    </div>
  );
}
