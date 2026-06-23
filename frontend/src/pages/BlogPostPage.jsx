import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getBlog, listBlogs } from "../lib/api";
import { Calendar, ArrowLeft, Loader2, ExternalLink } from "lucide-react";
import DOMPurify from "dompurify";
import CoverImage from "../components/CoverImage";

export default function BlogPostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    getBlog(slug)
      .then((data) => setBlog(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
    listBlogs().then((data) => setRelated(data.filter((b) => b.slug !== slug).slice(0, 3)));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (notFound || !blog) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-3xl mx-auto px-6 py-32 text-center">
          <h1 className="text-5xl font-black text-zinc-900">404</h1>
          <p className="mt-3 text-zinc-600">This update post could not be found.</p>
          <button onClick={() => navigate("/")} className="mt-6 inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-lg">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </button>
        </div>
      </div>
    );
  }

  const safeHtml = DOMPurify.sanitize(blog.content_html, { ADD_ATTR: ["target"] });

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors">
      <Navbar />

      <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-16">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-500 dark:text-zinc-400 hover:text-amber-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> All Updates
        </Link>

        <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600">
          <span className="inline-flex items-center gap-1.5 bg-amber-100 dark:bg-orange-500/20 text-amber-700 dark:text-orange-300 px-3 py-1 rounded-full">
            🐾 {blog.game_name}
          </span>
          <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 normal-case tracking-normal">
            <Calendar className="w-3.5 h-3.5" /> {blog.date}
          </span>
        </div>

        <h1 className="mt-4 text-4xl sm:text-5xl font-black text-zinc-900 dark:text-white leading-[1.1] tracking-tight">
          {blog.title}
        </h1>
        {blog.subtitle && (
          <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">{blog.subtitle}</p>
        )}

        {blog.cover_image && (
          <div className="mt-8 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <CoverImage
              src={blog.cover_image}
              alt={blog.title}
              aspect="aspect-[16/10]"
              padding="p-6 sm:p-10"
            />
          </div>
        )}

        <div
          className="blog-content mt-8"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        {blog.source_url && (
          <a
            href={blog.source_url}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-amber-600"
          >
            Original source <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </article>

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-12">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-5">Latest Blogs</h3>
            <div className="grid sm:grid-cols-3 gap-5">
              {related.map((b) => (
                <Link key={b.id} to={`/post/${b.slug}`} className="group flex gap-4 p-3 rounded-xl hover:bg-amber-50 dark:hover:bg-zinc-900 border border-transparent hover:border-amber-200 dark:hover:border-zinc-800 transition-colors">
                  <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100 dark:from-zinc-800 dark:to-zinc-900">
                    {b.cover_image && <img src={b.cover_image} alt={b.title} className="w-full h-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600">{b.game_name} · {b.date}</div>
                    <div className="mt-1 font-bold text-sm text-zinc-900 dark:text-white line-clamp-2 group-hover:text-amber-700">{b.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
