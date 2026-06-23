import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { getBlog, createBlog, updateBlog, verifyToken } from "../lib/api";
import { ArrowLeft, Save, Loader2, Eye } from "lucide-react";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block"],
    ["link", "image", "video"],
    [{ align: [] }],
    ["clean"],
  ],
};

export default function AdminBlogEditorPage({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    date: "",
    cover_image: "",
    source_url: "",
    content_html: "",
    slug: "",
  });
  const [showPreview, setShowPreview] = useState(false);
  const quillRef = useRef(null);

  useEffect(() => {
    verifyToken().then((ok) => {
      if (!ok) navigate("/admin/login");
    });
  }, [navigate]);

  useEffect(() => {
    if (isEdit && id) {
      getBlog(id)
        .then((data) =>
          setForm({
            title: data.title || "",
            subtitle: data.subtitle || "",
            date: data.date || "",
            cover_image: data.cover_image || "",
            source_url: data.source_url || "",
            content_html: data.content_html || "",
            slug: data.slug || "",
          })
        )
        .catch(() => setError("Failed to load blog."))
        .finally(() => setLoading(false));
    }
  }, [isEdit, id]);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (isEdit) {
        await updateBlog(id, form);
      } else {
        await createBlog(form);
      }
      navigate("/admin");
    } catch (e) {
      setError(e?.response?.data?.detail || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-amber-600">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPreview((s) => !s)}
              className="inline-flex items-center gap-1.5 bg-white border border-zinc-200 hover:border-amber-400 text-zinc-800 text-sm font-semibold px-3 py-2 rounded-lg"
            >
              <Eye className="w-4 h-4" /> {showPreview ? "Edit" : "Preview"}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-4 py-2 rounded-lg shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? "Save" : "Publish"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-extrabold text-zinc-900 mb-6">{isEdit ? "Edit Blog Post" : "New Blog Post"}</h1>

        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>
        )}

        {showPreview ? (
          <article className="bg-white border border-zinc-200 rounded-xl p-8">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">Pet Simulator X: OG · {form.date || "Today"}</div>
            <h2 className="mt-3 text-4xl font-black text-zinc-900">{form.title || "Untitled"}</h2>
            {form.subtitle && <p className="mt-2 text-zinc-600">{form.subtitle}</p>}
            {form.cover_image && (
              <img src={form.cover_image} alt="" className="mt-6 rounded-xl w-full" />
            )}
            <div className="blog-content mt-6" dangerouslySetInnerHTML={{ __html: form.content_html }} />
          </article>
        ) : (
          <div className="space-y-5">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="e.g. Hellish Update"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Subtitle / Description</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => handleChange("subtitle", e.target.value)}
                  className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="A short description shown under the title"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Display Date</label>
                  <input
                    type="text"
                    value={form.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    placeholder="August 25, 2021"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Slug (URL)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => handleChange("slug", e.target.value)}
                    className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
                    placeholder="auto-generated from title if blank"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Cover Image URL</label>
                <input
                  type="url"
                  value={form.cover_image}
                  onChange={(e) => handleChange("cover_image", e.target.value)}
                  className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="https://..."
                />
                {form.cover_image && (
                  <img src={form.cover_image} alt="cover preview" className="mt-2 max-h-40 rounded-md border border-zinc-200" />
                )}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Source URL (optional)</label>
                <input
                  type="url"
                  value={form.source_url}
                  onChange={(e) => handleChange("source_url", e.target.value)}
                  className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="https://www.biggames.io/post/..."
                />
              </div>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">Content</label>
              <div className="editor-wrapper">
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={form.content_html}
                  onChange={(html) => handleChange("content_html", html)}
                  modules={quillModules}
                  placeholder="Write your update notes here..."
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
