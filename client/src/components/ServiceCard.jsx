import { Link } from "react-router-dom";
import { Star, MapPin } from "lucide-react";

export default function ServiceCard({ service }) {
  const { provider } = service;
  return (
    <article className="bg-white rounded-2xl p-5 border border-brand/10 hover:border-brand hover:shadow-lg transition flex flex-col">
      {service.image?.url && <img src={service.image.url} alt="" className="-mx-5 -mt-5 mb-3 h-32 w-[calc(100%+2.5rem)] max-w-none object-cover rounded-t-2xl" />}
      <p className="text-xs font-bold text-brand">{service.categoryId?.name}</p>
      <h3 className="mt-1 font-bold text-lg leading-snug">{service.serviceName}</h3>
      <p className="mt-1 text-sm text-ink/70">by <Link to={`/providers/${provider.id}`} className="underline hover:text-brand">{provider.name}</Link> · {provider.experience} yrs experience</p>
      <p className="mt-3 flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1"><Star size={15} className="text-marigold fill-marigold" />{provider.averageRating || "New"} ({provider.totalReviews})</span>
        <span className="flex items-center gap-1"><MapPin size={15} />{provider.serviceAreas?.[0] || "Local"}</span>
      </p>
      <Link to={`/book/${service._id}`} className="mt-4 text-center bg-brand hover:bg-brand-dark text-white font-bold text-sm py-2 rounded-lg">Book now</Link>
      <p className="pt-3 font-display font-bold text-xl">
        {service.pricingType === "FIXED" ? `₹${service.price}` : <span className="text-base text-brand">Request a quote</span>}
      </p>
    </article>
  );
}
