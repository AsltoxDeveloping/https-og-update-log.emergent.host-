import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { listBlogs } from "../lib/api";
import { Loader2, ArrowLeft } from "lucide-react";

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

export default function PreviousUpdatesPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listBlogs()
      .then((data) => {
        const sorted = [...data].sort(
          (a, b) => parsePostDate(b).getTime() - parsePostDate(a).getTime()
        );
        setBlogs(sorted);
      })
      .finally(() => setLoading(false));
  }, []);

  const previous = useMemo(() => blogs.slice(1), [blogs]);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-500 dark:text-zinc-400 hover:text-orange-500"
        >
          <ArrowLeft className="w-4 h-4" /> Home
        </Link>
        <div className="mt-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">Archive</div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white">Previous Updates</h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Browse every update dated before the current one.
            </p>
          </div>
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {previous.length} {previous.length === 1 ? "update" : "updates"}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : previous.length === 0 ? (
          <div className="mt-12 bg-orange-50 dark:bg-zinc-900 border border-orange-100 dark:border-zinc-800 rounded-2xl p-10 text-center">
            <div className="text-lg font-bold text-zinc-900 dark:text-white">No older updates yet</div>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Once a newer blog is published, this page will list the older ones.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {previous.map((b) => (
              <Link
                key={b.id}
                to={`/post/${b.slug}`}
                className="group block bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 hover:border-orange-200 dark:hover:border-orange-700 shadow-sm hover:shadow-lg transition-all overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100 dark:from-zinc-800 dark:to-zinc-900">
                  {b.cover_image ? (
                    <img
                      src={b.cover_image}
                      alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-orange-600 font-bold text-xl">PSX:OG</div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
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
        )}
      </main>
      <Footer />
    </div>
  );
}
