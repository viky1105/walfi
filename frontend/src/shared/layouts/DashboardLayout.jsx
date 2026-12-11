import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Briefcase,
  LayoutDashboard,
  Settings,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Navigate, useNavigate } from "react-router-dom";
import { useWallet } from "@solana/wallet-adapter-react";

import Logo from "../components/ui/Logo/Logo";
import WalletMultiButton from "../components/ui/WalletMultiButton/WalletMultiButton";
import { PageBoundary } from "../components/ui/States";
import { disconnectSocket } from "../hooks/useSocket";

const NAV = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Wallets", path: "/dashboard/wallets", icon: Wallet },
  { label: "Activity", path: "/dashboard/activity", icon: Activity },
  { label: "Portfolio", path: "/dashboard/portfolio", icon: Briefcase },
  { label: "Trades", path: "/dashboard/paperTrades", icon: ArrowLeftRight },
  { label: "Analytics", path: "/dashboard/analytics", icon: BarChart3, desktopOnly: true },
];

function navClass(isActive) {
  return `flex items-center gap-2 rounded-full px-3 py-2 text-sm transition ${
    isActive ? "bg-white/10 text-ink" : "text-muted hover:bg-white/5 hover:text-ink"
  }`;
}

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const { disconnect } = useWallet();
  const [authed] = useState(() => Boolean(localStorage.getItem("walfi_token")));

  async function signOut() {
    localStorage.removeItem("walfi_token");
    disconnectSocket();
    try {
      await disconnect();
    } catch {
      /* wallet may already be disconnected */
    }
    navigate("/");
  }

  if (!authed) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <NavLink to="/dashboard" className="shrink-0" aria-label="walfi overview">
            <Logo size="sm" />
          </NavLink>

          <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {NAV.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) => navClass(isActive)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <NavLink
              to="/dashboard/docs"
              className="hidden rounded-full p-2 text-muted hover:bg-white/5 hover:text-ink sm:inline-flex"
              aria-label="Docs"
            >
              <BookOpen size={18} />
            </NavLink>
            <NavLink
              to="/dashboard/analytics"
              className="rounded-full p-2 text-muted hover:bg-white/5 hover:text-ink lg:hidden"
              aria-label="Analytics"
            >
              <BarChart3 size={18} />
            </NavLink>
            <NavLink
              to="/dashboard/settings"
              className="rounded-full p-2 text-muted hover:bg-white/5 hover:text-ink"
              aria-label="Settings"
            >
              <Settings size={18} />
            </NavLink>
            <button type="button" onClick={signOut} className="btn btn-ghost hidden h-9 px-3 sm:inline-flex">
              Sign out
            </button>
            <WalletMultiButton className="wallet-connect-inline" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:pb-12">
        <PageBoundary>{children}</PageBoundary>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 backdrop-blur-md lg:hidden"
        aria-label="Mobile"
      >
        <div className="grid grid-cols-5">
          {NAV.filter((item) => !item.desktopOnly).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] ${
                    isActive ? "text-ink" : "text-faint"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
