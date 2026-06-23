import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, PawPrint, Lock } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur border-b border-amber-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <PawPrint className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-extrabold text-zinc-900 text-base tracking-tight">Pet Simulator X: OG</span>
              <span className="text-[10px] text-amber-600 font-semibold uppercase tracking-wider">Update Log</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            <Link to="/" className="text-sm font-semibold text-zinc-700 hover:text-amber-600 transition-colors">Blog</Link>
            <a href="https://www.roblox.com" target="_blank" rel="noreferrer" className="text-sm font-semibold text-zinc-700 hover:text-amber-600 transition-colors">Play</a>
            <a href="https://discord.com" target="_blank" rel="noreferrer" className="text-sm font-semibold text-zinc-700 hover:text-amber-600 transition-colors">Discord</a>
            <button
              onClick={() => navigate("/admin/login")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-amber-600 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" /> Admin
            </button>
          </div>

          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        {open && (
          <div className="md:hidden pb-4 flex flex-col gap-3 border-t border-amber-100 pt-3">
            <Link to="/" onClick={() => setOpen(false)} className="text-sm font-semibold text-zinc-700">Blog</Link>
            <a href="https://www.roblox.com" className="text-sm font-semibold text-zinc-700">Play</a>
            <a href="https://discord.com" className="text-sm font-semibold text-zinc-700">Discord</a>
            <button onClick={() => { setOpen(false); navigate("/admin/login"); }} className="text-left text-sm font-semibold text-zinc-700">Admin</button>
          </div>
        )}
      </div>
    </nav>
  );
}
