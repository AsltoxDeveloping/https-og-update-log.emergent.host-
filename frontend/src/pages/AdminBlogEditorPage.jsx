import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { getBlog, createBlog, updateBlog, verifyToken, uploadImage } from "../lib/api";
import { ArrowLeft, Save, Loader2, Eye, Upload, ImageIcon, Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "../components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";

function formatDateDisplay(d) {
  if (!d) return "";
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

const baseToolbar = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: [] }, { background: [] }],
  [{ list: "ordered" }, { list: "bullet" }],
  ["blockquote", "code-block"],
  ["link", "image", "video"],
  [{ align: [] }],
  ["clean"],
];

export default function AdminBlogEditorPage({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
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
  const coverInputRef = useRef(null);

  // Custom image handler: opens file picker, uploads, inserts URL into editor
  const imageHandler = () => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImage(file);
        const editor = quillRef.current?.getEditor();
        if (!editor) return;
        const range = editor.getSelection(true);
        editor.insertEmbed(range.index, "image", url, "user");
        editor.setSelection(range.index + 1);
      } catch (e) {
        alert("Failed to upload image: " + (e?.response?.data?.detail || e.message));
      }
    };
  };

  const quillModules = useMemo(
    () => ({
      toolbar: {
        container: baseToolbar,
        handlers: { image: imageHandler },
      },
    }),
    []
  );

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
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={form.date}
                      onChange={(e) => handleChange("date", e.target.value)}
                      className="flex-1 border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                      placeholder="August 25, 2021"
                    />
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 bg-white border border-zinc-200 hover:border-amber-400 text-zinc-800 font-semibold text-sm px-3 py-2.5 rounded-lg whitespace-nowrap"
                          title="Pick a date"
                        >
                          <CalendarIcon className="w-4 h-4" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                          mode="single"
                          onSelect={(d) => d && handleChange("date", formatDateDisplay(d))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500">Type any text or pick from calendar.</p>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Cover Image</label>
                <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={form.cover_image}
                    onChange={(e) => handleChange("cover_image", e.target.value)}
                    className="flex-1 border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    placeholder="Paste an image URL or upload a file →"
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={uploadingCover}
                    className="inline-flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm px-4 py-2.5 rounded-lg whitespace-nowrap disabled:opacity-60"
                  >
                    {uploadingCover ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Upload File
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    ref={coverInputRef}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingCover(true);
                      try {
                        const url = await uploadImage(file);
                        handleChange("cover_image", url);
                      } catch (err) {
                        alert("Upload failed: " + (err?.response?.data?.detail || err.message));
                      } finally {
                        setUploadingCover(false);
                        e.target.value = "";
                      }
                    }}
                  />
                </div>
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
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">Content</label>
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500"><ImageIcon className="w-3 h-3" /> Click the image icon in the toolbar to upload</span>
              </div>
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
