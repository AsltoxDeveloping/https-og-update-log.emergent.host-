import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { api } from "../lib/api";

function diffParts(targetMs) {
  const now = Date.now();
  let delta = Math.max(0, targetMs - now);
  const days = Math.floor(delta / 86400000);
  delta -= days * 86400000;
  const hours = Math.floor(delta / 3600000);
  delta -= hours * 3600000;
  const minutes = Math.floor(delta / 60000);
  delta -= minutes * 60000;
  const seconds = Math.floor(delta / 1000);
  return { days, hours, minutes, seconds, finished: targetMs <= now };
}

export default function CountdownTimer() {
  const [cfg, setCfg] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    api
      .get("/countdown")
      .then((r) => setCfg(r.data))
      .catch(() => setCfg(null));
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!cfg || !cfg.enabled || !cfg.target_iso) return null;

  const targetMs = Date.parse(cfg.target_iso);
  if (Number.isNaN(targetMs)) return null;

  const { days, hours, minutes, seconds, finished } = diffParts(targetMs);
  // eslint-disable-next-line no-unused-vars
  const _tick = now; // re-render trigger

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
      <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-orange-500 to-amber-500 dark:from-orange-600 dark:to-amber-600 shadow-xl">
        <div className="px-6 sm:px-10 py-8 sm:py-10 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur text-xs font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5" /> {cfg.title || "Next Update"}
          </div>
          {cfg.subtitle && (
            <p className="mt-3 text-sm sm:text-base text-white/90 max-w-2xl mx-auto">
              {cfg.subtitle}
            </p>
          )}

          {finished ? (
            <h2 className="mt-5 text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
              It's here! 🎉
            </h2>
          ) : (
            <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4 max-w-2xl mx-auto">
              <TimeBox value={days} label="Days" />
              <TimeBox value={hours} label="Hours" />
              <TimeBox value={minutes} label="Minutes" />
              <TimeBox value={seconds} label="Seconds" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TimeBox({ value, label }) {
  return (
    <div className="bg-white/15 backdrop-blur rounded-2xl py-4 sm:py-6 px-2 sm:px-3">
      <div className="text-3xl sm:text-5xl md:text-6xl font-black tabular-nums tracking-tight leading-none">
        {String(value).padStart(2, "0")}
      </div>
      <div className="mt-1 sm:mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-white/85">
        {label}
      </div>
    </div>
  );
}
