import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Lock, ShoppingBag, Moon } from "lucide-react";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur border-b border-orange-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left: hamburger + logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden p-2 rounded-lg hover:bg-orange-50 text-zinc-700"
              aria-label="Menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg overflow-hidden shadow-sm group-hover:scale-105 transition-transform ring-1 ring-orange-100">
                <img src={LOGO_URL} alt="Smile Games" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-orange-500 text-lg tracking-tight">Smile Games</span>
            </Link>
          </div>

          {/* Center: tabs */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                isHome ? "bg-orange-100 text-orange-700" : "text-zinc-600 hover:text-orange-600"
              }`}
            >
              Home
            </Link>
            <a
              href="https://www.roblox.com/games/105001656332022/PSX-OG#!/about"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-1.5 rounded-full text-sm font-semibold text-zinc-600 hover:text-orange-600 transition-colors"
            >
              Play
            </a>
            <a
              href="https://discord.gg/5fxkJDSv5"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-1.5 rounded-full text-sm font-semibold text-zinc-600 hover:text-orange-600 transition-colors"
            >
              Discord
            </a>
            <button
              onClick={() => navigate("/admin/login")}
              className="px-4 py-1.5 rounded-full text-sm font-semibold text-zinc-600 hover:text-orange-600 transition-colors inline-flex items-center gap-1"
            >
              <Lock className="w-3.5 h-3.5" /> Admin
            </button>
          </div>

          {/* Right: icon buttons */}
          <div className="flex items-center gap-2">
            <button
              className="w-9 h-9 rounded-lg border border-zinc-200 hover:bg-orange-50 hover:border-orange-200 flex items-center justify-center text-zinc-600 transition-colors"
              aria-label="Theme"
            >
              <Moon className="w-4 h-4" />
            </button>
            <button
              className="w-9 h-9 rounded-lg border border-zinc-200 hover:bg-orange-50 hover:border-orange-200 flex items-center justify-center text-zinc-600 transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden pb-4 flex flex-col gap-1 border-t border-orange-100 pt-3">
            <Link to="/" onClick={() => setOpen(false)} className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 hover:bg-orange-50">Home</Link>
            <a href="https://www.roblox.com/games/105001656332022/PSX-OG#!/about" className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 hover:bg-orange-50">Play</a>
            <a href="https://discord.gg/5fxkJDSv5" className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 hover:bg-orange-50">Discord</a>
            <button onClick={() => { setOpen(false); navigate("/admin/login"); }} className="px-3 py-2 rounded-md text-sm font-semibold text-zinc-700 hover:bg-orange-50 text-left">Admin</button>
          </div>
        )}
      </div>
    </nav>
  );
}
