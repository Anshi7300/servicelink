import { useEffect, useState } from "react";
import api from "../utils/api.js";
import ImageUpload from "../components/ImageUpload.jsx";

export default function Profile() {
  const [f, setF] = useState({ name: "", phone: "", address: "" });
  const [email, setEmail] = useState("");
  const [img, setImg] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { api.get("/users/profile").then(({ data: { user } }) => { setEmail(user.email); setImg(user.profileImage?.url || ""); setF({ name: user.name, phone: user.phone || "", address: user.address || "" }); }); }, []);
  const save = async (e) => {
    e.preventDefault(); setMsg("");
    try { await api.put("/users/profile", f); setMsg("Profile updated"); } catch (err) { setMsg(err.response?.data?.message || "Could not save"); }
  };
  const input = "w-full border border-brand/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand";
  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">My account</h1>
      <form onSubmit={save} className="mt-6 bg-white rounded-2xl p-6 border border-brand/10 space-y-4">
        <ImageUpload endpoint="/users/profile/image" currentUrl={img} onDone={(i) => setImg(i.url)} label="Change photo" />
        <p className="text-sm text-ink/70">Email: {email}</p>
        <label className="block text-sm font-medium">Name<input required className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="block text-sm font-medium">Phone<input className={input} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
        <label className="block text-sm font-medium">Address<textarea rows="2" className={input} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></label>
        {msg && <p role="status" className="text-sm font-medium text-brand">{msg}</p>}
        <button className="bg-brand hover:bg-brand-dark text-white font-bold px-6 py-2.5 rounded-lg">Save</button>
      </form>
    </div>
  );
}
