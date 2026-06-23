import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { previewImport, createBlog, verifyToken } from "../lib/api";
import { ArrowLeft, Link2, Loader2, Save, Sparkles } from "lucide-react";
import DOMPurify from "dompurify";

export default function AdminImportPage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    verifyToken().then((ok) => {
      if (!ok) navigate("/admin/login");
    });
  }, [navigate]);

  const handlePreview = async (e) => {
    e.preventDefault();
    setError("");
    setData(null);
    setLoading(true);
    try {
      const res = await previewImport(url);
      setData(res);
    } catch (e) {
      setError(e?.response?.data?.detail || "Failed to fetch URL.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    setError("");
    try {
      await createBlog({
        title: data.title,
        subtitle: data.subtitle,
        date: data.date,
        cover_image: data.cover_image,
        content_html: data.content_html,
        source_url: data.source_url,
      });
      navigate("/admin");
    } catch (e) {
      setError(e?.response?.data?.detail || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-amber-600">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <h1 className="text-sm font-bold text-zinc-900">Import from URL</h1>
          <span className="w-20" />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-zinc-200 rounded-xl p-7">
          <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Auto-Import
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-zinc-900">Paste a Pet Simulator X blog link</h2>
          <p className="text-sm text-zinc-500 mt-1">
            We'll fetch the title, date, cover image, and content for you. You can review and edit before publishing.
          </p>

          <form onSubmit={handlePreview} className="mt-5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.biggames.io/post/pet-simulator-x-..."
                className="w-full pl-9 pr-3 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm px-5 py-3 rounded-lg disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Fetch Content
            </button>
          </form>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>
          )}
        </div>

        {data && (
          <div className="mt-6 bg-white border border-zinc-200 rounded-xl p-7">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-zinc-900">Preview</h3>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-4 py-2 rounded-lg shadow-sm disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save as Blog Post
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm mb-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">Title</label>
                <input
                  className="mt-1 w-full border border-zinc-200 rounded-md px-3 py-2"
                  value={data.title}
                  onChange={(e) => setData({ ...data, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">Date</label>
                <input
                  className="mt-1 w-full border border-zinc-200 rounded-md px-3 py-2"
                  value={data.date}
                  onChange={(e) => setData({ ...data, date: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">Subtitle</label>
                <input
                  className="mt-1 w-full border border-zinc-200 rounded-md px-3 py-2"
                  value={data.subtitle}
                  onChange={(e) => setData({ ...data, subtitle: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">Cover Image</label>
                <input
                  className="mt-1 w-full border border-zinc-200 rounded-md px-3 py-2"
                  value={data.cover_image}
                  onChange={(e) => setData({ ...data, cover_image: e.target.value })}
                />
                {data.cover_image && <img src={data.cover_image} alt="" className="mt-2 max-h-40 rounded-md border" />}
              </div>
            </div>
            <div className="border-t border-zinc-100 pt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">Scraped Content (preview)</label>
              <div
                className="blog-content border border-zinc-200 rounded-md p-4 max-h-96 overflow-y-auto bg-zinc-50"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.content_html) }}
              />
              <p className="mt-2 text-xs text-zinc-500">Want to edit the content? Save first, then open the post in the editor.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
