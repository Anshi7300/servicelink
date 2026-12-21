import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell } from "lucide-react";
import api from "../utils/api.js";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const { pathname } = useLocation();
  const load = () => api.get("/notifications").then((r) => setCount(r.data.unreadCount)).catch(() => {});
  useEffect(() => { load(); }, [pathname]); // refresh on every page change
  useEffect(() => { const t = setInterval(load, 30000); return () => clearInterval(t); }, []); // and every 30 seconds
  return (
    <Link to="/notifications" aria-label={`Notifications, ${count} unread`} className="relative p-2 rounded-lg hover:bg-brand-light">
      <Bell size={20} />
      {count > 0 && <span className="absolute -top-0.5 -right-0.5 bg-marigold text-xs font-bold rounded-full min-w-[18px] h-[18px] grid place-items-center">{count}</span>}
    </Link>
  );
}
