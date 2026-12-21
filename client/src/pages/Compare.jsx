import { useEffect, useState } from "react";
import api from "../utils/api.js";

export default function Compare() {
  const [all, setAll] = useState([]);
  const [sel, setSel] = useState([]);
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get("/providers").then((r) => setAll(r.data.providers)); }, []);
  useEffect(() => { Promise.all(sel.map((id) => api.get(`/providers/${id}`))).then((rs) => setRows(rs.map((r) => r.data))); }, [sel]);
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < 3 ? [...sel, id] : sel);
  const minPrice = (s) => { const p = s.filter((x) => x.pricingType === "FIXED").map((x) => x.price); return p.length ? `₹${Math.min(...p)}` : "On quote"; };
  const lines = [
    ["Rating", (d) => `${d.provider.averageRating || "New"} (${d.provider.totalReviews} reviews)`],
    ["Experience", (d) => `${d.provider.experience} years`],
    ["Starting price", (d) => minPrice(d.services)],
    ["Service areas", (d) => d.provider.serviceAreas?.join(", ") || "-"],
    ["Available days", (d) => d.availability?.availableDays?.join(", ") || "Not set"],
    ["Daily slots", (d) => d.availability?.timeSlots?.length ?? 0],
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Compare providers</h1>
      <p className="text-sm text-ink/70 mt-1">Pick up to 3 providers.</p>
      <div className="mt-4 flex flex-wrap gap-2">{all.map((p) => (
        <button key={p.id} aria-pressed={sel.includes(p.id)} onClick={() => toggle(p.id)} className={`px-3 py-1.5 rounded-lg border text-sm font-medium ${sel.includes(p.id) ? "bg-brand text-white border-brand" : "bg-white"}`}>{p.name}</button>))}</div>
      {rows.length > 1 && (
        <div className="mt-6 overflow-x-auto"><table className="w-full bg-white rounded-2xl border border-brand/10 text-sm">
          <thead><tr><th className="p-3 text-left"></th>{rows.map((d) => <th key={d.provider.id} className="p-3 text-left font-display">{d.provider.name}</th>)}</tr></thead>
          <tbody>{lines.map(([label, fn]) => <tr key={label} className="border-t"><th className="p-3 text-left font-medium">{label}</th>{rows.map((d) => <td key={d.provider.id} className="p-3">{fn(d)}</td>)}</tr>)}</tbody>
        </table></div>
      )}
      {rows.length < 2 && <p className="mt-6 bg-white p-6 rounded-2xl text-center">Select at least 2 providers to compare.</p>}
    </div>
  );
}
