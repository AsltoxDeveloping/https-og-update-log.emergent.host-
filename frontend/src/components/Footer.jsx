import React from "react";
import { Link } from "react-router-dom";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

export default function Footer() {
  return (
    <footer className="mt-8 border-t border-orange-100 bg-orange-50/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid md:grid-cols-3 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg overflow-hidden shadow-sm ring-1 ring-orange-100">
                <img src={LOGO_URL} alt="Smile Games" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-orange-500 text-lg">Smile Games</span>
            </Link>
            <p className="mt-4 text-sm text-zinc-600 leading-relaxed max-w-sm">
              Game studio behind Pet Simulator X — merch drops, weekly dev updates, and a massive Roblox community.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 mb-3">Site</h4>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li><Link to="/" className="hover:text-orange-600">Home</Link></li>
              <li><a href="https://www.roblox.com/games/105001656332022/PSX-OG#!/about" target="_blank" rel="noreferrer" className="hover:text-orange-600">Play</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 mb-3">Connect</h4>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li><a href="https://discord.gg/5fxkJDSv5" target="_blank" rel="noreferrer" className="hover:text-orange-600">Discord</a></li>
              <li><a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-orange-600">YouTube</a></li>
              <li><a href="https://www.roblox.com/groups/" target="_blank" rel="noreferrer" className="hover:text-orange-600">Roblox</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-orange-100 text-center text-xs text-zinc-500">
          © {new Date().getFullYear()} Smile Games. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
