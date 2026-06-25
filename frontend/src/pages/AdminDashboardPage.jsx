import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listBlogs, deleteBlog, logout, verifyToken } from "../lib/api";
import { Plus, Pencil, Trash2, LogOut, Link2, ExternalLink, Loader2, Clock } from "lucide-react";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_og-update-log/artifacts/vhgyur65_Screenshot%202026-06-20%2011.28.55%20PM.png";

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    setLoading(true);
    const data = await listBlogs();
    setBlogs(data);
    setLoading(false);
  };

  useEffect(() => {
    verifyToken().then((ok) => {
      if (!ok) navigate("/admin/login");
      else load();
    });
  }, [navigate]);

  const handleDelete = async (blog) => {
    if (!window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;
    setDeleting(blog.id);
    try {
      await deleteBlog(blog.id);
      setBlogs((b) => b.filter((x) => x.id !== blog.id));
    } catch (e) {
      alert("Failed to delete blog.");
    } finally {
      setDeleting(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg overflow-hidden shadow-md ring-2 ring-amber-200">
              <img src={LOGO_URL} alt="Pet Simulator X: OG" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-extrabold text-zinc-900 text-sm">Admin Dashboard</span>
              <span className="text-[10px] text-amber-600 font-semibold uppercase tracking-wider">Pet Simulator X: OG</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="text-sm font-semibold text-zinc-600 hover:text-amber-600 hidden sm:inline-flex items-center gap-1">
              View site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button onClick={handleLogout} className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-sm font-semibold px-3 py-2 rounded-lg">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-900">Blog Posts</h1>
            <p className="text-sm text-zinc-500 mt-1">Manage all your update logs from here.</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/admin/countdown" className="inline-flex items-center gap-1.5 bg-white border border-zinc-200 hover:border-orange-400 text-zinc-800 font-semibold text-sm px-3 py-2.5 rounded-lg">
              <Clock className="w-4 h-4" /> Countdown
            </Link>
            <Link to="/admin/import" className="inline-flex items-center gap-1.5 bg-white border border-zinc-200 hover:border-amber-400 text-zinc-800 font-semibold text-sm px-3 py-2.5 rounded-lg">
              <Link2 className="w-4 h-4" /> Import from URL
            </Link>
            <Link to="/admin/new" className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-3.5 py-2.5 rounded-lg shadow-sm">
              <Plus className="w-4 h-4" /> New Blog
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            {blogs.length === 0 ? (
              <div className="py-16 text-center text-zinc-500">No blog posts yet. Create one!</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 text-zinc-600">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">Title</th>
                    <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Date</th>
                    <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Slug</th>
                    <th className="text-right px-5 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((b) => (
                    <tr key={b.id} className="border-t border-zinc-100 hover:bg-amber-50/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 shrink-0 rounded-md overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100">
                            {b.cover_image && <img src={b.cover_image} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <div className="font-bold text-zinc-900">{b.title}</div>
                            {b.subtitle && <div className="text-xs text-zinc-500 line-clamp-1 max-w-md">{b.subtitle}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-zinc-600 hidden md:table-cell whitespace-nowrap">{b.date}</td>
                      <td className="px-5 py-4 text-zinc-500 hidden lg:table-cell"><code className="text-xs">{b.slug}</code></td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link to={`/post/${b.slug}`} className="p-2 hover:bg-zinc-100 rounded-md text-zinc-600" title="View">
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <Link to={`/admin/edit/${b.id}`} className="p-2 hover:bg-amber-100 rounded-md text-amber-700" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(b)}
                            disabled={deleting === b.id}
                            className="p-2 hover:bg-red-100 rounded-md text-red-600 disabled:opacity-50"
                            title="Delete"
                          >
                            {deleting === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
