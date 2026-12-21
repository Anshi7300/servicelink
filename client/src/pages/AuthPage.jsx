import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// One page used for both /login and /register
export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "CUSTOMER" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      isRegister ? await register(form) : await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Something went wrong"); }
    finally { setBusy(false); }
  };

  const input = "w-full border border-brand/20 rounded-lg px-3 py-2 focus:border-brand outline-none";
  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold">{isRegister ? "Create your account" : "Welcome back"}</h1>
      <form onSubmit={submit} className="mt-6 bg-white rounded-2xl p-6 border border-brand/10 space-y-4">
        {error && <p role="alert" className="bg-red-50 text-red-700 text-sm p-3 rounded-lg">{error}</p>}
        {isRegister && (
          <>
            <label className="block text-sm font-medium">I want to
              <select className={input} value={form.role} onChange={set("role")}>
                <option value="CUSTOMER">Book services</option>
                <option value="SERVICE_PROVIDER">Offer my services</option>
              </select>
            </label>
            <label className="block text-sm font-medium">Full name<input className={input} required value={form.name} onChange={set("name")} /></label>
            <label className="block text-sm font-medium">Phone<input className={input} value={form.phone} onChange={set("phone")} /></label>
          </>
        )}
        <label className="block text-sm font-medium">Email<input type="email" className={input} required value={form.email} onChange={set("email")} /></label>
        <label className="block text-sm font-medium">Password<input type="password" minLength={6} className={input} required value={form.password} onChange={set("password")} /></label>
        <button disabled={busy} className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-2.5 rounded-lg disabled:opacity-60">
          {busy ? "Please wait..." : isRegister ? "Create account" : "Log in"}
        </button>
        <p className="text-sm text-center">
          {isRegister ? "Already have an account?" : "New to ServiceLink?"}{" "}
          <Link className="text-brand font-bold" to={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create account"}</Link>
        </p>
      </form>
    </div>
  );
}
