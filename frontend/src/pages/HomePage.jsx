import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { listBlogs } from "../lib/api";
import { ArrowRight, Loader2, MessageCircle, Youtube, Users } from "lucide-react";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

// Parse the free-form display date ("August 25, 2021", "May 2026", etc.) into a Date.
// Falls back to created_at if parsing fails so newer posts still rank above older ones.
function parsePostDate(blog) {
  if (blog?.date) {
    const t = Date.parse(blog.date);
    if (!Number.isNaN(t)) return new Date(t);
  }
  if (blog?.created_at) {
    const t = Date.parse(blog.created_at);
    if (!Number.isNaN(t)) return new Date(t);
  }
  return new Date(0);
}

export default function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listBlogs()
      .then((data) => {
        // Sort by display date (newest first), tie-break with created_at
        const sorted = [...data].sort((a, b) => {
          const diff = parsePostDate(b).getTime() - parsePostDate(a).getTime();
          if (diff !== 0) return diff;
          return (
            new Date(b.created_at || 0).getTime() -
            new Date(a.created_at || 0).getTime()
          );
        });
        setBlogs(sorted);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const latest = blogs[0];
  const previous = blogs.slice(1);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-orange-200/60 via-white to-orange-200/60 dark:from-orange-900/30 dark:via-zinc-950 dark:to-orange-900/30" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(251,146,60,0.25),transparent_50%),radial-gradient(ellipse_at_top_right,rgba(251,146,60,0.25),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(251,146,60,0.18),transparent_50%),radial-gradient(ellipse_at_top_right,rgba(251,146,60,0.18),transparent_50%)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-20">
          {loading ? (
            <div className="flex items-center justify-center py-24 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : !latest ? (
            <div className="text-center py-24 text-zinc-500">No blog posts yet.</div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              {/* Left: image card */}
              <Link
                to={`/post/${latest.slug}`}
                className="relative group block rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-orange-100 to-amber-100 aspect-[4/3]"
              >
                {latest.cover_image ? (
                  <img
                    src={latest.cover_image}
                    alt={latest.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-orange-600 font-black text-4xl">PSX:OG</div>
                )}
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-zinc-900/85 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  {latest.game_name}
                </span>
              </Link>

              {/* Right: content */}
              <div>
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                  <span>Latest Dev Blog</span>
                  <span className="bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 px-2.5 py-1 rounded-full normal-case tracking-normal">
                    {latest.game_name}
                  </span>
                </div>
                <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-black text-zinc-900 dark:text-white leading-[1.05] tracking-tight">
                  {latest.title}
                </h1>
                {latest.subtitle && (
                  <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                    {latest.subtitle}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/post/${latest.slug}`}
                    className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-5 py-3 rounded-full shadow-md hover:shadow-lg transition-all"
                  >
                    Read More <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href="https://www.roblox.com/games/105001656332022/PSX-OG#!/about"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-orange-400 hover:text-orange-600 text-zinc-800 dark:text-zinc-200 font-bold text-sm px-5 py-3 rounded-full transition-all"
                  >
                    PSX: OG! | Play on Roblox
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FEATURED DETAIL CARD */}
      {latest && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-orange-50 via-orange-50/40 to-amber-50/40 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-900 border border-orange-100 dark:border-zinc-800">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative bg-gradient-to-br from-orange-100 to-amber-100 dark:from-zinc-800 dark:to-zinc-900 aspect-[4/3] md:aspect-auto md:min-h-[420px]">
                {latest.cover_image && (
                  <img src={latest.cover_image} alt={latest.title} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-7 md:p-10 flex flex-col justify-center">
                <span className="inline-flex self-start bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  {latest.game_name}
                </span>
                <h2 className="mt-3 text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white leading-tight">
                  {latest.title}
                </h2>
                {latest.subtitle && (
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400">{latest.subtitle}</p>
                )}
                <div className="mt-5 space-y-3">
                  <FeatureChip
                    img={latest.cover_image}
                    title="Read the full changelog"
                    desc="See all the new features, changes, and bug fixes in this update."
                  />
                  <FeatureChip
                    img={LOGO_URL}
                    title="Play right now"
                    desc="Jump into PSX: OG on Roblox and try the new content yourself."
                  />
                </div>
                <Link
                  to={`/post/${latest.slug}`}
                  className="mt-6 inline-flex self-start items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-5 py-2.5 rounded-full shadow-md transition-all"
                >
                  Read More <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PREVIOUS UPDATES */}
      {previous.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600 mb-5">
            Previous Updates
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {previous.map((b) => (
              <Link
                key={b.id}
                to={`/post/${b.slug}`}
                className="group block bg-white rounded-2xl border border-zinc-100 hover:border-orange-200 shadow-sm hover:shadow-lg transition-all overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100">
                  {b.cover_image ? (
                    <img src={b.cover_image} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-orange-600 font-bold text-xl">PSX:OG</div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex bg-orange-100 text-orange-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {b.game_name}
                    </span>
                    <span className="text-xs text-zinc-500">{b.date}</span>
                  </div>
                  <h4 className="mt-3 text-lg font-extrabold text-zinc-900 group-hover:text-orange-600 transition-colors leading-snug">
                    {b.title}
                  </h4>
                  {b.subtitle && (
                    <p className="mt-1.5 text-sm text-zinc-600 line-clamp-2">{b.subtitle}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* JOIN COMMUNITY */}
      <section className="relative mt-10">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-orange-50 to-white" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900">Join our community!</h2>
          <p className="mt-2 text-zinc-600">Get the latest updates, giveaways, and news.</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://discord.gg/5fxkJDSv5"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm px-5 py-3 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4" /> Join Discord
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold text-sm px-5 py-3 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <Youtube className="w-4 h-4" /> YouTube
            </a>
            <a
              href="https://www.roblox.com/groups/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm px-5 py-3 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <Users className="w-4 h-4" /> Roblox Group
            </a>
          </div>
        </div>
      </section>

      {/* BY THE NUMBERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 text-center">
        <div className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">By the Numbers</div>
        <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-zinc-900">Some Big Numbers</h2>
        <div className="mt-8 grid sm:grid-cols-2 max-w-3xl mx-auto gap-5">
          <StatCard value="5.9M+" label="PSX Visits" />
          <StatCard value="870" label="Concurrent Record" />
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FeatureChip({ img, title, desc }) {
  return (
    <div className="flex items-start gap-3 bg-white/80 dark:bg-zinc-800/60 backdrop-blur rounded-xl p-3 border border-orange-100 dark:border-zinc-700">
      <div className="w-14 h-14 shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100 dark:from-zinc-800 dark:to-zinc-900">
        {img && <img src={img} alt="" className="w-full h-full object-cover" />}
      </div>
      <div className="min-w-0">
        <div className="font-bold text-zinc-900 dark:text-white text-sm">{title}</div>
        <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5">{desc}</div>
      </div>
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-orange-100 dark:border-zinc-800 shadow-sm py-9 px-6">
      <div className="text-4xl sm:text-5xl font-black text-orange-500">{value}</div>
      <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{label}</div>
    </div>
  );
}
