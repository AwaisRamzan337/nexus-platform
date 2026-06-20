import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Walkthrough from "../components/Walkthrough";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview", num: "01" },
  { to: "/dashboard/calendar", label: "Calendar", num: "02" },
  { to: "/dashboard/calls", label: "Video Calls", num: "03" },
  { to: "/dashboard/documents", label: "Documents", num: "04" },
  { to: "/dashboard/payments", label: "Payments", num: "05" },
  { to: "/dashboard/security", label: "Security", num: "06" },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tourRunning, setTourRunning] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-parchment font-body flex flex-col md:flex-row">
      <Walkthrough running={tourRunning} setRunning={setTourRunning} />

      {/* Mobile top bar */}
      <div className="md:hidden bg-ink flex items-center justify-between px-5 py-4 sticky top-0 z-40">
        <div>
          <span className="font-mono text-gold text-[10px] tracking-[0.2em] uppercase">
            Ledger 001
          </span>
          <h1 className="font-display text-parchment text-xl -mt-0.5">Nexus</h1>
        </div>
        <button
          onClick={() => setMobileNavOpen((v) => !v)}
          className="text-parchment p-2"
          aria-label="Toggle navigation"
        >
          {mobileNavOpen ? "✕" : "☰"}
        </button>
      </div>

      <aside
        className={`w-full md:w-64 bg-ink flex flex-col shrink-0 md:min-h-screen ${
          mobileNavOpen ? "block" : "hidden"
        } md:block`}
      >
        <div className="hidden md:block px-6 py-7 ledger-rule">
          <span className="font-mono text-gold text-[10px] tracking-[0.2em] uppercase">
            Ledger 001
          </span>
          <h1 className="font-display text-parchment text-2xl mt-1">Nexus</h1>
        </div>

        <nav data-tour="nav" className="flex-1 py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/dashboard"}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm transition-colors border-l-2 ${
                  isActive
                    ? "border-gold text-parchment bg-ink-light"
                    : "border-transparent text-slate-light hover:text-parchment"
                }`
              }
            >
              <span className="font-mono text-xs text-gold-dim">{item.num}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-6 py-5 ledger-rule border-t border-ink-border">
          <p className="text-parchment text-sm font-medium">{user?.name}</p>
          <p className="text-slate-light text-xs uppercase tracking-wider font-mono mt-0.5 mb-3">
            {user?.role}
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                navigate("/dashboard");
                setMobileNavOpen(false);
                setTimeout(() => setTourRunning(true), 200);
              }}
              className="text-xs text-slate-light hover:text-parchment font-mono uppercase tracking-wider"
            >
              Take tour
            </button>
            <button
              onClick={handleLogout}
              className="text-xs text-gold hover:text-gold-light font-mono uppercase tracking-wider"
            >
              Sign out →
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
