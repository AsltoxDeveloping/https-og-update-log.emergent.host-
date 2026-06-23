import React from "react";
import { Link } from "react-router-dom";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

export default function Footer() {
  return (
    <footer className="mt-8 border-t border-orange-100 dark:border-zinc-800 bg-orange-50/40 dark:bg-zinc-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid md:grid-cols-3 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg overflow-hidden shadow-sm ring-1 ring-orange-100 dark:ring-zinc-700">
                <img src={LOGO_URL} alt="Smile Games" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-orange-500 text-lg">Smile Games</span>
            </Link>
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              Game studio behind Pet Simulator X — merch drops, weekly dev updates, and a massive Roblox community.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white mb-3">Site</h4>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li><Link to="/" className="hover:text-orange-600">Home</Link></li>
              <li><Link to="/previous" className="hover:text-orange-600">Previous Updates</Link></li>
              <li><a href="https://pet-simulator-og.emergent.host/" target="_blank" rel="noreferrer" className="hover:text-orange-600">Value List</a></li>
              <li><a href="https://www.roblox.com/games/105001656332022/PSX-OG#!/about" target="_blank" rel="noreferrer" className="hover:text-orange-600">Play</a></li>
              <li><Link to="/settings" className="hover:text-orange-600">Settings</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white mb-3">Connect</h4>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li><a href="https://discord.gg/D9zbKR7nJ" target="_blank" rel="noreferrer" className="hover:text-orange-600">Discord</a></li>
              <li><a href="https://www.youtube.com/@smilegamespets" target="_blank" rel="noreferrer" className="hover:text-orange-600">YouTube</a></li>
              <li><a href="https://www.roblox.com/communities/32444639/Smile-Games-Pets" target="_blank" rel="noreferrer" className="hover:text-orange-600">Roblox Group</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-orange-100 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-500">
          © {new Date().getFullYear()} Smile Games. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
