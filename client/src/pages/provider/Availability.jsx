import { useEffect, useState } from "react";
import api from "../../utils/api.js";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function Availability() {
  const [days, setDays] = useState([]);
  const [slots, setSlots] = useState([]);
  const [off, setOff] = useState([]);
  const [slot, setSlot] = useState({ from: "10:00", to: "11:00" });
  const [date, setDate] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    api.get("/providers/profile").then(({ data: { availability: a } }) => {
      if (a) { setDays(a.availableDays); setSlots(a.timeSlots); setOff(a.unavailableDates.map((d) => d.slice(0, 10))); }
    });
  }, []);
  const addSlot = () => { const s = `${slot.from}-${slot.to}`; if (slot.from < slot.to && !slots.includes(s)) setSlots([...slots, s].sort()); };
  const save = async () => {
    setMsg("");
    try { await api.put("/providers/availability", { availableDays: days, timeSlots: slots, unavailableDates: off }); setMsg("Availability saved"); }
    catch (e) { setMsg(e.response?.data?.message || "Could not save"); }
  };
  const chip = "px-3 py-1.5 rounded-lg border text-sm font-medium";
  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-3xl font-bold">Availability</h1>
      <section><h2 className="font-bold">Working days</h2>
        <div className="mt-2 flex flex-wrap gap-2">{DAYS.map((d) => (
          <button key={d} type="button" aria-pressed={days.includes(d)} onClick={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])}
            className={`${chip} ${days.includes(d) ? "bg-brand text-white border-brand" : "bg-white"}`}>{d}</button>))}</div>
      </section>
      <section><h2 className="font-bold">Time slots</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input type="time" value={slot.from} onChange={(e) => setSlot({ ...slot, from: e.target.value })} className={chip} />
          <span>to</span>
          <input type="time" value={slot.to} onChange={(e) => setSlot({ ...slot, to: e.target.value })} className={chip} />
          <button type="button" onClick={addSlot} className="bg-marigold font-bold px-4 py-1.5 rounded-lg text-sm">Add slot</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">{slots.map((s) => <button key={s} onClick={() => setSlots(slots.filter((x) => x !== s))} className={`${chip} bg-white`} title="Click to remove">{s} ✕</button>)}</div>
      </section>
      <section><h2 className="font-bold">Days off</h2>
        <div className="mt-2 flex gap-2"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={chip} />
          <button type="button" onClick={() => date && !off.includes(date) && setOff([...off, date].sort()) && setDate("")} className="bg-marigold font-bold px-4 py-1.5 rounded-lg text-sm">Add</button></div>
        <div className="mt-3 flex flex-wrap gap-2">{off.map((d) => <button key={d} onClick={() => setOff(off.filter((x) => x !== d))} className={`${chip} bg-white`}>{d} ✕</button>)}</div>
      </section>
      {msg && <p role="status" className="text-sm font-medium text-brand">{msg}</p>}
      <button onClick={save} className="bg-brand hover:bg-brand-dark text-white font-bold px-6 py-2.5 rounded-lg">Save availability</button>
    </div>
  );
}
