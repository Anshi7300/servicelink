import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

// For each role: which API to call, which stat cards to show, and quick links
const CONFIG = {
  CUSTOMER: { url: "/bookings/my-stats",
    cards: [["Total bookings", "totalBookings"], ["Upcoming", "upcomingBookings"], ["Completed", "completedBookings"], ["Cancelled", "cancelledBookings"]],
    links: [["/services", "Browse services"], ["/providers", "Find providers"], ["/compare", "Compare providers"], ["/bookings", "My bookings"], ["/reviews", "My reviews"], ["/complaints", "Complaints"], ["/profile", "My profile"], ["/notifications", "Notifications"]] },
  SERVICE_PROVIDER: { url: "/providers/dashboard",
    cards: [["Total bookings", "totalBookings"], ["Pending requests", "pendingRequests"], ["Accepted", "acceptedBookings"], ["Completed services", "completedServices"], ["Estimated earnings", "estimatedEarnings", "₹"], ["Average rating", "averageRating"]],
    links: [["/bookings", "Booking requests"], ["/provider/services", "My services"], ["/provider/availability", "Availability"], ["/provider/earnings", "Earnings"], ["/reviews", "My reviews"], ["/provider/profile", "Business profile"], ["/profile", "Account"], ["/notifications", "Notifications"]] },
  ADMIN: { url: "/admin/dashboard",
    cards: [["Customers", "totalCustomers"], ["Service providers", "totalProviders"], ["Pending approvals", "pendingApprovals"], ["Total bookings", "totalBookings"], ["Completed", "completedBookings"], ["Cancelled", "cancelledBookings"], ["Pending bookings", "pendingBookings"], ["Open complaints", "openComplaints"]],
    links: [["/admin/providers", "Verify providers"], ["/admin/users", "Manage users"], ["/admin/categories", "Categories"], ["/admin/services", "Services"], ["/admin/bookings", "Bookings"], ["/admin/complaints", "Complaints"], ["/admin/reports", "Reports"], ["/notifications", "Notifications"]] },
};

export default function Dashboard() {
  const { user } = useAuth();
  const cfg = CONFIG[user.role];
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get(cfg.url).then((r) => setData(r.data)).catch(() => setError("Could not load dashboard")); }, [cfg.url]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Hello, {user.name}</h1>
      <p className="text-ink/70">Logged in as {user.role.replace("_", " ")}</p>
      <div className="mt-5 flex flex-wrap gap-2">{cfg.links.map(([to, label]) => <Link key={to} to={to} className="bg-white border border-brand/20 hover:border-brand text-sm font-medium px-4 py-2 rounded-lg">{label}</Link>)}</div>
      {error && <p role="alert" className="mt-6 text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6">Loading...</p>}
      {data && (
        <>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">{cfg.cards.map(([label, key, prefix]) => <StatCard key={key} label={label} value={data.stats[key]} prefix={prefix} />)}</div>
          <h2 className="mt-10 text-xl font-bold">{user.role === "SERVICE_PROVIDER" ? "Recent booking requests" : "Recent bookings"}</h2>
          {data.recent.length === 0 && <p className="mt-3">Nothing here yet.</p>}
          <ul className="mt-3 space-y-2">{data.recent.map((b) => (
            <li key={b._id} className="bg-white rounded-xl p-4 border border-brand/10 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[180px]"><p className="font-bold">{b.serviceId?.serviceName}</p>
                <p className="text-sm text-ink/70">{user.role === "SERVICE_PROVIDER" ? b.customerId?.name : user.role === "ADMIN" ? `${b.customerId?.name} → ${b.providerId?.name}` : b.providerId?.name} · {b.bookingDate.slice(0, 10)}</p></div>
              <StatusBadge status={b.status} />
              {user.role !== "ADMIN" && <Link to={`/bookings/${b._id}`} className="text-sm text-brand font-medium">View</Link>}
            </li>))}</ul>
        </>
      )}
    </div>
  );
}
