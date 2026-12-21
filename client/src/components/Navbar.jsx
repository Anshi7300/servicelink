import Logo from "./Logo.jsx";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Services", to: "/services" },
  { label: "Providers", to: "/providers" },
  { label: "How it works", to: "/#how" },
  { label: "About", to: "/about" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const close = () => setOpen(false);
  const askLogout = () => { close(); setConfirmOpen(true); }; // only opens the popup
  const doLogout = async () => {
    setConfirmOpen(false);
    await logout();
    navigate("/");
  };

  const mobileLink = "block py-3 text-base font-medium border-b border-brand/10";

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-brand/10">
        <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" onClick={close} aria-label="ServiceLink home">
            <Logo />
          </Link>

          <ul className="hidden md:flex gap-8 text-sm font-medium">
            {links.map((l) => (
              <li key={l.label}><Link to={l.to} className="hover:text-brand">{l.label}</Link></li>
            ))}
          </ul>

          <div className="hidden md:flex gap-3 items-center">
            {user ? (
              <>
                <NotificationBell />
                <Link to="/dashboard" className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-brand-light">Dashboard</Link>
                <button onClick={askLogout} className="px-4 py-2 text-sm font-bold rounded-lg bg-marigold hover:bg-marigold-dark">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-brand-light">Log in</Link>
                <Link to="/register" className="px-4 py-2 text-sm font-bold rounded-lg bg-marigold hover:bg-marigold-dark">Join free</Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center gap-1">
            {user && <NotificationBell />}
            <button
              className="p-2 rounded-lg hover:bg-brand-light"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="md:hidden px-4 pb-5 bg-white border-t border-brand/10 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <ul>
              {links.map((l) => (
                <li key={l.label}><Link to={l.to} onClick={close} className={mobileLink}>{l.label}</Link></li>
              ))}
              {user && (
                <>
                  <li><Link to="/dashboard" onClick={close} className={mobileLink}>Dashboard</Link></li>
                  <li><Link to="/notifications" onClick={close} className={mobileLink}>Notifications</Link></li>
                </>
              )}
            </ul>
            <div className="mt-4 flex flex-col gap-3">
              {user ? (
                <>
                  <p className="text-sm text-ink/70">Signed in as {user.name}</p>
                  <button onClick={askLogout} className="w-full py-3 font-bold rounded-lg bg-marigold hover:bg-marigold-dark">Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={close} className="w-full text-center py-3 font-medium rounded-lg border border-brand text-brand">Log in</Link>
                  <Link to="/register" onClick={close} className="w-full text-center py-3 font-bold rounded-lg bg-marigold hover:bg-marigold-dark">Join free</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Outside <header> on purpose, so the popup covers the whole screen */}
      <ConfirmDialog
        open={confirmOpen}
        title="Log out?"
        message="Are you sure you want to log out?"
        confirmText="Yes, log out"
        onConfirm={doLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}