import { Link } from "react-router-dom";
import { Star, MapPin } from "lucide-react";

export default function ProviderCard({ p }) {
  return (
    <Link to={`/providers/${p.id}`} className="bg-white rounded-2xl p-5 border border-brand/10 hover:border-brand hover:shadow-lg transition block">
      {p.profileImage?.url ? <img src={p.profileImage.url} alt="" className="w-12 h-12 rounded-full object-cover" /> : <span className="grid place-items-center w-12 h-12 rounded-full bg-brand text-white font-display font-bold text-lg">{p.name[0]}</span>}
      <h3 className="mt-3 font-bold text-lg">{p.name}</h3>
      <p className="text-sm text-ink/70">{p.serviceCategories?.map((c) => c.name).join(", ")}</p>
      <p className="mt-3 flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1"><Star size={15} className="text-marigold fill-marigold" />{p.averageRating || "New"} ({p.totalReviews})</span>
        <span>{p.experience} yrs</span>
        <span className="flex items-center gap-1"><MapPin size={15} />{p.serviceAreas?.[0] || "Local"}</span>
      </p>
    </Link>
  );
}
