import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ReviewBox from "../components/ReviewBox.jsx";

export default function BookingDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [b, setB] = useState(null);
  const [review, setReview] = useState(null);
  const [msg, setMsg] = useState("");
  const [quote, setQuote] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otp, setOtp] = useState("");
  const load = () => api.get(`/bookings/${id}`).then((r) => { setB(r.data.booking); setReview(r.data.review); }).catch(() => setMsg("Booking not found"));
  useEffect(() => { load(); }, [id]);

  const act = async (fn, ok) => {
    setMsg("");
    try { const r = await fn(); if (ok) setMsg(ok); await load(); return r; } catch (e) { setMsg(e.response?.data?.message || "Action failed"); }
  };
  const setStatus = (s) => act(() => api.put(`/bookings/${id}/status`, { status: s }));
  const sure = (text, fn) => window.confirm(text) && fn();

  if (!b) return <p className="p-10 text-center">{msg || "Loading..."}</p>;
  const isProvider = user.role === "SERVICE_PROVIDER", isCustomer = user.role === "CUSTOMER";
  const btn = "font-bold text-sm px-4 py-2 rounded-lg";
  const row = (k, v) => v ? <p className="text-sm"><b>{k}:</b> {v}</p> : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link to="/bookings" className="text-sm text-brand font-medium">← All bookings</Link>
      <div className="mt-3 bg-white rounded-2xl p-6 border border-brand/10 space-y-2">
        <h1 className="text-2xl font-bold">{b.serviceId?.serviceName} <StatusBadge status={b.status} /></h1>
        {row("Category", b.categoryId?.name)}
        {row("Date and time", `${b.bookingDate.slice(0, 10)}, ${b.timeSlot}`)}
        {row(isProvider ? "Customer" : "Provider", isProvider ? `${b.customerId?.name} (${b.customerId?.phone || "no phone"})` : `${b.providerId?.name} (${b.providerId?.phone || "no phone"})`)}
        {row("Address", b.address)}
        {Object.entries(b.categorySpecificDetails || {}).map(([k, v]) => row(k, v))}
        {row("Requirements", b.customerRequirements)}
        {row("Type", b.bookingType === "FIXED" ? "Fixed price" : "Request and quotation")}
        {row("Quoted price", b.quotedPrice && `₹${b.quotedPrice}`)}
        {row("Price", b.finalPrice && `₹${b.finalPrice}`)}
        {row("Payment", "Pay after service (directly to provider)")}
      </div>

      {msg && <p role="status" className="mt-4 text-sm font-medium text-brand">{msg}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {isProvider && b.status === "PENDING" && b.bookingType === "FIXED" && <button className={`${btn} bg-brand text-white`} onClick={() => setStatus("ACCEPTED")}>Accept</button>}
        {isProvider && b.status === "PENDING" && <button className={`${btn} bg-red-600 text-white`} onClick={() => sure("Reject this request?", () => setStatus("REJECTED"))}>Reject</button>}
        {isProvider && b.status === "PENDING" && b.bookingType === "QUOTE" && (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); act(() => api.post(`/bookings/${id}/quote`, { quotedPrice: Number(quote) })); }}>
            <input type="number" min="1" required placeholder="Quote ₹" value={quote} onChange={(e) => setQuote(e.target.value)} className="border border-brand/20 rounded-lg px-3 py-2 text-sm w-32" />
            <button className={`${btn} bg-marigold`}>Send quote</button></form>)}
        {isProvider && ["ACCEPTED", "CONFIRMED"].includes(b.status) && <button className={`${btn} bg-brand text-white`} onClick={() => setStatus("IN_PROGRESS")}>Start service</button>}
        {isProvider && b.status === "IN_PROGRESS" && (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); act(() => api.post(`/bookings/${id}/verify-completion`, { otp: otpInput }), "Service completed"); }}>
            <input inputMode="numeric" maxLength="6" required placeholder="Customer OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} className="border border-brand/20 rounded-lg px-3 py-2 text-sm w-36" />
            <button className={`${btn} bg-brand text-white`}>Complete service</button></form>)}

        {isCustomer && b.status === "QUOTE_SENT" && <button className={`${btn} bg-brand text-white`} onClick={() => act(() => api.post(`/bookings/${id}/accept-quote`))}>Accept quote ₹{b.quotedPrice}</button>}
        {isCustomer && b.status === "QUOTE_SENT" && <button className={`${btn} bg-red-600 text-white`} onClick={() => sure("Reject this quote?", () => setStatus("REJECTED"))}>Reject quote</button>}
        {isCustomer && ["PENDING", "QUOTE_SENT", "ACCEPTED", "CONFIRMED"].includes(b.status) && <button className={`${btn} border border-red-600 text-red-600`} onClick={() => sure("Cancel this booking?", () => setStatus("CANCELLED"))}>Cancel booking</button>}
        {isCustomer && b.status === "IN_PROGRESS" && <button className={`${btn} bg-marigold`} onClick={async () => { const r = await act(() => api.post(`/bookings/${id}/generate-otp`)); if (r) setOtp(r.data.otp); }}>Show completion OTP</button>}
      </div>
      {isCustomer && b.status === "COMPLETED" && <ReviewBox bookingId={id} review={review} onDone={load} />}
      {isCustomer && <Link to={`/complaints?booking=${id}`} className="inline-block mt-5 text-sm text-red-600 font-medium">Raise a complaint</Link>}
      {otp && <p className="mt-4 bg-brand-light p-4 rounded-xl text-center">Share this OTP with the provider only when the work is done:<br /><b className="text-3xl tracking-widest font-display">{otp}</b><br /><span className="text-xs">Valid for 1 hour</span></p>}
    </div>
  );
}
