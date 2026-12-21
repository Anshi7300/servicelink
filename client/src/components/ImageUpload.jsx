import { useState } from "react";
import api from "../utils/api.js";

// Small reusable uploader: picks a file, sends it to `endpoint`, calls onDone(image)
export default function ImageUpload({ endpoint, currentUrl, onDone, label = "Upload image" }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setMsg("Image must be under 2 MB");
    const fd = new FormData();
    fd.append("image", file);
    setBusy(true); setMsg("");
    try { const { data } = await api.post(endpoint, fd); onDone?.(data.image); }
    catch (err) { setMsg(err.response?.data?.message || "Upload failed"); }
    finally { setBusy(false); e.target.value = ""; }
  };
  return (
    <div className="flex items-center gap-3">
      {currentUrl && <img src={currentUrl} alt="" className="w-14 h-14 rounded-lg object-cover" />}
      <label className="cursor-pointer text-sm text-brand font-medium focus-within:outline focus-within:outline-2 focus-within:outline-marigold">
        <input type="file" accept="image/*" className="sr-only" onChange={pick} disabled={busy} />
        {busy ? "Uploading..." : label}
      </label>
      {msg && <span role="alert" className="text-xs text-red-700">{msg}</span>}
    </div>
  );
}
