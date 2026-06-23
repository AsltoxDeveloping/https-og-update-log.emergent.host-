import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar } from "lucide-react";

export default function BlogCard({ blog, featured = false }) {
  if (featured) {
    return (
      <Link
        to={`/post/${blog.slug}`}
        className="group block rounded-2xl overflow-hidden bg-white border border-zinc-200 hover:border-amber-300 shadow-sm hover:shadow-xl transition-all duration-300"
      >
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[16/10] md:aspect-auto overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100">
            {blog.cover_image ? (
              <img
                src={blog.cover_image}
                alt={blog.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-amber-700 font-bold text-2xl">PSX:OG</div>
            )}
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
              FEATURED
            </span>
          </div>
          <div className="p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider">
              <span>{blog.game_name}</span>
              <span className="w-1 h-1 bg-amber-400 rounded-full" />
              <span className="flex items-center gap-1 text-zinc-500"><Calendar className="w-3 h-3" />{blog.date}</span>
            </div>
            <h2 className="mt-3 text-3xl font-extrabold text-zinc-900 group-hover:text-amber-700 transition-colors leading-tight">
              {blog.title}
            </h2>
            {blog.subtitle && (
              <p className="mt-3 text-zinc-600 leading-relaxed">{blog.subtitle}</p>
            )}
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-amber-600 group-hover:gap-3 transition-all">
              Read update <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/post/${blog.slug}`}
      className="group block rounded-xl overflow-hidden bg-white border border-zinc-200 hover:border-amber-300 shadow-sm hover:shadow-lg transition-all duration-300"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100">
        {blog.cover_image ? (
          <img
            src={blog.cover_image}
            alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-amber-700 font-bold text-xl">PSX:OG</div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-amber-600 uppercase tracking-wider">
          <span>{blog.game_name}</span>
          <span className="w-1 h-1 bg-amber-400 rounded-full" />
          <span className="text-zinc-500">{blog.date}</span>
        </div>
        <h3 className="mt-2 text-lg font-extrabold text-zinc-900 group-hover:text-amber-700 transition-colors leading-snug line-clamp-2">
          {blog.title}
        </h3>
        {blog.subtitle && (
          <p className="mt-2 text-sm text-zinc-600 line-clamp-2">{blog.subtitle}</p>
        )}
      </div>
    </Link>
  );
}
