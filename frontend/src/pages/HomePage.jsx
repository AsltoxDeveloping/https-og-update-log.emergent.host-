import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BlogCard from "../components/BlogCard";
import { listBlogs } from "../lib/api";
import { Sparkles, PawPrint, Loader2 } from "lucide-react";

export default function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listBlogs()
      .then((data) => setBlogs(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const featured = blogs[0];
  const rest = blogs.slice(1);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/40 via-white to-white">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.18),transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Official Update Log
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-black text-zinc-900 leading-[1.05] tracking-tight">
            Pet Simulator X: <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">OG</span>
          </h1>
          <p className="mt-4 text-lg text-zinc-600 max-w-2xl leading-relaxed">
            All the latest patches, new pets, islands, and changes — straight from the dev team. Stay up to date with every update we ship.
          </p>
          <div className="mt-7 flex items-center gap-3">
            <a href="#latest" className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm px-5 py-3 rounded-lg transition-colors">
              <PawPrint className="w-4 h-4" /> Browse Updates
            </a>
            <a href="https://www.roblox.com/games/105001656332022/PSX-OG#!/about" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-white border border-zinc-200 hover:border-amber-400 hover:text-amber-600 font-bold text-sm px-5 py-3 rounded-lg transition-all">
              Play Now
            </a>
          </div>
        </div>
      </section>

      {/* Latest blog list */}
      <section id="latest" className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900">Latest Updates</h2>
            <p className="text-sm text-zinc-500 mt-1">Patch notes, new content, and community changes.</p>
          </div>
          <span className="hidden sm:block text-xs font-semibold text-zinc-500">{blogs.length} {blogs.length === 1 ? "post" : "posts"}</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-24 text-zinc-500">No blog posts yet.</div>
        ) : (
          <>
            {featured && (
              <div className="mb-10">
                <BlogCard blog={featured} featured />
              </div>
            )}
            {rest.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((b) => (
                  <BlogCard key={b.id} blog={b} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </div>
  );
}
