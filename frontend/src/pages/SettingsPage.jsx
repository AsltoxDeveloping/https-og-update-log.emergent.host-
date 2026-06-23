import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useTheme } from "../contexts/ThemeContext";
import { Sun, Moon, Check, Lock, LogOut, ArrowRight } from "lucide-react";
import { isLoggedIn, logout } from "../lib/api";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const loggedIn = isLoggedIn();

  const options = [
    { id: "light", label: "Light Mode", desc: "Bright, classic look", icon: Sun },
    { id: "dark", label: "Dark Mode", desc: "Easy on the eyes at night", icon: Moon },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white">Settings</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Personalize your experience.</p>
        </div>

        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-orange-500">Appearance</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Choose how Smile Games looks to you.</p>

          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            {options.map(({ id, label, desc, icon: Icon }) => {
              const active = theme === id;
              return (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={`relative text-left p-5 rounded-xl border-2 transition-all ${
                    active
                      ? "border-orange-400 bg-orange-50 dark:bg-orange-500/10"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-orange-200 dark:hover:border-orange-600"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        id === "dark" ? "bg-zinc-900 text-white" : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-white">{label}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">{desc}</div>
                    </div>
                  </div>
                  {active && (
                    <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-orange-500">Admin Panel</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Manage blog posts, import updates from URLs, and configure the site.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {loggedIn ? (
              <>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-4 py-2.5 rounded-lg shadow-sm transition-colors"
                >
                  <Lock className="w-4 h-4" /> Open Admin Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => { logout(); window.location.reload(); }}
                  className="inline-flex items-center gap-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-red-300 text-zinc-800 dark:text-zinc-200 hover:text-red-600 font-semibold text-sm px-4 py-2.5 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-900 text-white font-bold text-sm px-4 py-2.5 rounded-lg shadow-sm transition-colors"
              >
                <Lock className="w-4 h-4" /> Admin Sign In
              </Link>
            )}
          </div>
        </section>

        <section className="mt-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-orange-500">About</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Smile Games — the studio behind Pet Simulator X: OG. Weekly dev blogs, updates, and a thriving Roblox community.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
