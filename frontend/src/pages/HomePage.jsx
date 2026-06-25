import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { listBlogs } from "../lib/api";
import { ArrowRight, Loader2, MessageCircle, Youtube, Users } from "lucide-react";
import CoverImage from "../components/CoverImage";
import CountdownTimer from "../components/CountdownTimer";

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

      <CountdownTimer />

      {/* FEATURED LATEST UPDATE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 md:pt-14">
        {loading ? (
          <div className="flex items-center justify-center py-24 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : !latest ? (
          <div className="text-center py-24 text-zinc-500">No blog posts yet.</div>
        ) : (
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-orange-50 via-orange-50/40 to-amber-50/40 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-900 border border-orange-100 dark:border-zinc-800">
            <div className="grid md:grid-cols-2 gap-0">
              <Link to={`/post/${latest.slug}`} className="block group">
                <CoverImage
                  src={latest.cover_image}
                  alt={latest.title}
                  aspect="aspect-[4/3] md:aspect-auto md:min-h-[420px] md:h-full"
                  padding="p-6 sm:p-8 md:p-10"
                />
              </Link>
              <div className="p-5 sm:p-7 md:p-10 flex flex-col justify-center">
                <span className="inline-flex self-start bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  {latest.game_name}
                </span>
                <h1 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white leading-tight">
                  {latest.title}
                </h1>
                {latest.subtitle && (
                  <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">{latest.subtitle}</p>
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
        )}
      </section>

      {/* PREVIOUS UPDATES */}
      {previous.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-end justify-between mb-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
              Previous Updates
            </h3>
            <Link to="/previous" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-orange-600 inline-flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {previous.slice(0, 3).map((b) => (
              <Link
                key={b.id}
                to={`/post/${b.slug}`}
                className="group block bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 hover:border-orange-200 dark:hover:border-orange-700 shadow-sm hover:shadow-lg transition-all overflow-hidden"
              >
                <CoverImage
                  src={b.cover_image}
                  alt={b.title}
                  aspect="aspect-[16/10]"
                  padding="p-5 sm:p-6"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {b.game_name}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{b.date}</span>
                  </div>
                  <h4 className="mt-3 text-lg font-extrabold text-zinc-900 dark:text-white group-hover:text-orange-600 transition-colors leading-snug">
                    {b.title}
                  </h4>
                  {b.subtitle && (
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">{b.subtitle}</p>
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
