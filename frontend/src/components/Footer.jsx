import React from "react";
import { Twitter, Youtube, MessageCircle } from "lucide-react";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-amber-100 bg-zinc-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg overflow-hidden shadow-md ring-2 ring-amber-200">
                <img src={LOGO_URL} alt="Pet Simulator X: OG" className="w-full h-full object-cover" />
              </div>
              <span className="font-extrabold text-zinc-900">Pet Simulator X: OG</span>
            </div>
            <p className="mt-4 text-sm text-zinc-600 leading-relaxed max-w-sm">
              Bringing back the original Pet Simulator X experience. Weekly updates, new pets, and endless adventures.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 mb-3">Game</h4>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li><a href="#" className="hover:text-amber-600">Play on Roblox</a></li>
              <li><a href="#" className="hover:text-amber-600">Pets & Eggs</a></li>
              <li><a href="#" className="hover:text-amber-600">Trading Guide</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 mb-3">Community</h4>
            <div className="flex items-center gap-3">
              <a href="https://discord.gg/5fxkJDSv5" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-amber-400 hover:bg-amber-50 flex items-center justify-center transition-colors" title="Join our Discord"><MessageCircle className="w-4 h-4 text-zinc-700" /></a>
              <a href="#" className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-amber-400 hover:bg-amber-50 flex items-center justify-center transition-colors"><Twitter className="w-4 h-4 text-zinc-700" /></a>
              <a href="#" className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-amber-400 hover:bg-amber-50 flex items-center justify-center transition-colors"><Youtube className="w-4 h-4 text-zinc-700" /></a>
            </div>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-zinc-200 flex flex-col md:flex-row md:items-center justify-between text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} SmileGameStudios. All rights reserved.</span>
          <span className="mt-2 md:mt-0">Fan project · Not affiliated with BIG Games</span>
        </div>
      </div>
    </footer>
  );
}
