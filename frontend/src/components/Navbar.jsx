import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Lock, Moon, Sun, Settings } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

const NAV_LINKS = [
  { label: "Home", to: "/", type: "route" },
  { label: "Previous Updates", to: "/previous", type: "route" },
  { label: "Value List", to: "https://pet-simulator-og.emergent.host/", type: "external" },
  { label: "Play", to: "https://www.roblox.com/games/105001656332022/PSX-OG#!/about", type: "external" },
  { label: "Discord", to: "https://discord.gg/D9zbKR7nJ", type: "external" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isActive = (link) => link.type === "route" && location.pathname === link.to;

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur border-b border-orange-100 dark:border-zinc-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left: hamburger + logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              aria-label="Menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg overflow-hidden shadow-sm group-hover:scale-105 transition-transform ring-1 ring-orange-100 dark:ring-zinc-700">
                <img src={LOGO_URL} alt="Smile Games" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-orange-500 text-lg tracking-tight">Smile Games</span>
            </Link>
          </div>

          {/* Center: tabs */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const cls = `px-3.5 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                isActive(link)
                  ? "bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400"
              }`;
              if (link.type === "route") {
                return (
                  <Link key={link.label} to={link.to} className={cls}>
                    {link.label}
                  </Link>
                );
              }
              return (
                <a key={link.label} href={link.to} target="_blank" rel="noreferrer" className={cls}>
                  {link.label}
                </a>
              );
            })}
            <button
              onClick={() => navigate("/admin/login")}
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors inline-flex items-center gap-1"
            >
              <Lock className="w-3.5 h-3.5" /> Admin
            </button>
          </div>

          {/* Right: icon buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-orange-50 dark:hover:bg-zinc-800 hover:border-orange-200 dark:hover:border-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition-colors"
              aria-label="Toggle theme"
              title={theme === "dark" ? "Switch to Light" : "Switch to Dark"}
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/settings"
              className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-orange-50 dark:hover:bg-zinc-800 hover:border-orange-200 dark:hover:border-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition-colors"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {open && (
          <div className="lg:hidden pb-4 flex flex-col gap-1 border-t border-orange-100 dark:border-zinc-800 pt-3">
            {NAV_LINKS.map((link) =>
              link.type === "route" ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-orange-50 dark:hover:bg-zinc-800"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.to}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-orange-50 dark:hover:bg-zinc-800"
                >
                  {link.label}
                </a>
              )
            )}
            <Link to="/settings" onClick={() => setOpen(false)} className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-orange-50 dark:hover:bg-zinc-800">Settings</Link>
            <button
              onClick={() => { setOpen(false); navigate("/admin/login"); }}
              className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-orange-50 dark:hover:bg-zinc-800 text-left"
            >
              Admin
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
