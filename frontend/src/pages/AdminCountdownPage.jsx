import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, verifyToken } from "../lib/api";
import { ArrowLeft, Save, Loader2, Clock, X } from "lucide-react";

function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getFullYear() +
    "-" +
    pad(d.getMonth() + 1) +
    "-" +
    pad(d.getDate()) +
    "T" +
    pad(d.getHours()) +
    ":" +
    pad(d.getMinutes())
  );
}

function fromLocalInput(local) {
  if (!local) return "";
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString();
}

export default function AdminCountdownPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    title: "Next Update",
    subtitle: "",
    target_local: "",
    enabled: true,
  });

  useEffect(() => {
    verifyToken().then((ok) => {
      if (!ok) {
        navigate("/admin/login");
        return;
      }
      api
        .get("/countdown")
        .then((r) => {
          const d = r.data;
          setForm({
            title: d.title || "Next Update",
            subtitle: d.subtitle || "",
            target_local: toLocalInput(d.target_iso),
            enabled: d.enabled !== false,
          });
        })
        .finally(() => setLoading(false));
    });
  }, [navigate]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMsg("");
    try {
      await api.put("/admin/countdown", {
        title: form.title,
        subtitle: form.subtitle,
        target_iso: fromLocalInput(form.target_local),
        enabled: form.enabled,
      });
      setMsg("Saved! The timer is updated on the homepage.");
    } catch (e) {
      setError(e?.response?.data?.detail || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleDisable = () => {
    setField("enabled", false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-orange-600"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <h1 className="text-sm font-bold text-zinc-900 inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> Update Countdown
          </h1>
          <span className="w-24" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-zinc-200 rounded-2xl p-7 shadow-sm">
          <h2 className="text-2xl font-extrabold text-zinc-900">Countdown Timer</h2>
          <p className="mt-1 text-sm text-zinc-500">
            This banner appears at the top of the homepage. Set the date/time of the
            next update — the timer counts down every second.
          </p>

          <div className="mt-6 space-y-5">
            <label className="flex items-center gap-3 text-sm font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setField("enabled", e.target.checked)}
                className="w-4 h-4 accent-orange-500"
              />
              Show countdown on homepage
            </label>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Next Update"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Subtitle / Description (optional)
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setField("subtitle", e.target.value)}
                className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Get ready for the biggest update yet!"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Target Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={form.target_local}
                onChange={(e) => setField("target_local", e.target.value)}
                className="mt-1.5 w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <p className="mt-1 text-xs text-zinc-500">Set in your local timezone.</p>
            </div>
          </div>

          {error && (
            <div className="mt-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
              {error}
            </div>
          )}
          {msg && (
            <div className="mt-5 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-2.5">
              {msg}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2.5 rounded-lg shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Countdown
            </button>
            {form.enabled && (
              <button
                onClick={handleDisable}
                className="inline-flex items-center gap-1.5 bg-white border border-zinc-200 hover:border-red-300 text-zinc-700 hover:text-red-600 text-sm font-semibold px-4 py-2.5 rounded-lg"
              >
                <X className="w-4 h-4" /> Hide from Homepage
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
