import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api.js";
import { CATEGORY_FIELDS } from "../config/categoryFields.js";

export default function BookingForm() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [av, setAv] = useState(null);
  const [f, setF] = useState({ bookingDate: "", timeSlot: "", address: "", customerRequirements: "" });
  const [extra, setExtra] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/services/${serviceId}`).then(async ({ data }) => {
      setService(data.service);
      api.get(`/providers/${data.service.providerId._id}`).then((r) => setAv(r.data.availability)).catch(() => setAv(null));
    }).catch(() => setError("Service not found"));
  }, [serviceId]);

  if (!service) return <p className="p-10 text-center">{error || "Loading..."}</p>;
  const fields = CATEGORY_FIELDS[service.categoryId.name] || [];
  const today = new Date().toISOString().slice(0, 10);
  const input = "w-full border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const { data } = await api.post("/bookings", { serviceId, ...f, categorySpecificDetails: extra });
      navigate(`/bookings/${data.booking._id}`);
    } catch (err) { setError(err.response?.data?.message || "Could not create booking"); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Book: {service.serviceName}</h1>
      <p className="text-sm text-ink/70 mt-1">{service.categoryId.name} · by {service.providerId.name} · {service.pricingType === "FIXED" ? `₹${service.price}` : "Provider will send a quote"}</p>
      <form onSubmit={submit} className="mt-6 bg-white rounded-2xl p-6 border border-brand/10 space-y-4">
        {error && <p role="alert" className="bg-red-50 text-red-700 text-sm p-3 rounded-lg">{error}</p>}
        {!av && <p className="bg-amber-50 text-amber-800 text-sm p-3 rounded-lg">This provider has not set availability yet.</p>}
        {av && <p className="text-sm">Works on: <b>{av.availableDays.join(", ")}</b></p>}
        <label className="block text-sm font-medium">Date<input type="date" required min={today} className={input} value={f.bookingDate} onChange={(e) => setF({ ...f, bookingDate: e.target.value })} /></label>
        <label className="block text-sm font-medium">Time slot
          <select required className={input} value={f.timeSlot} onChange={(e) => setF({ ...f, timeSlot: e.target.value })}>
            <option value="">Choose a slot</option>{av?.timeSlots.map((t) => <option key={t}>{t}</option>)}
          </select></label>
        <label className="block text-sm font-medium">Address<textarea required rows="2" className={input} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></label>
        {fields.map((fd) => (
          <label key={fd.name} className="block text-sm font-medium">{fd.label}
            {fd.type === "select" ? (
              <select required={fd.required} className={input} value={extra[fd.name] || ""} onChange={(e) => setExtra({ ...extra, [fd.name]: e.target.value })}>
                <option value="">Choose</option>{fd.options.map((o) => <option key={o}>{o}</option>)}</select>
            ) : fd.type === "textarea" ? (
              <textarea required={fd.required} rows="2" className={input} value={extra[fd.name] || ""} onChange={(e) => setExtra({ ...extra, [fd.name]: e.target.value })} />
            ) : (
              <input required={fd.required} className={input} value={extra[fd.name] || ""} onChange={(e) => setExtra({ ...extra, [fd.name]: e.target.value })} />
            )}</label>
        ))}
        <label className="block text-sm font-medium">Other requirements<textarea rows="2" className={input} value={f.customerRequirements} onChange={(e) => setF({ ...f, customerRequirements: e.target.value })} /></label>
        <fieldset className="border border-brand/10 rounded-lg p-3 text-sm">
          <legend className="px-1 font-medium">Payment</legend>
          <label className="flex items-center gap-2"><input type="radio" checked readOnly /> Service ke baad pay karein (provider ko seedha)</label>
          <label className="flex items-center gap-2 mt-1 opacity-50"><input type="radio" disabled /> Online payment <span className="text-xs font-bold bg-gray-200 px-2 rounded">Coming soon</span></label>
        </fieldset>
        <button disabled={busy || !av} className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-2.5 rounded-lg disabled:opacity-50">{busy ? "Please wait..." : "Confirm booking"}</button>
      </form>
    </div>
  );
}
