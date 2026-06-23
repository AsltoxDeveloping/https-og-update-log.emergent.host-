import React from "react";

/**
 * CoverImage
 * Displays an image with a blurred, scaled-up copy of itself as a background
 * so square / portrait / irregular images sit nicely inside any aspect-ratio box
 * without being awkwardly cropped.
 */
export default function CoverImage({
  src,
  alt = "",
  aspect = "aspect-[16/10]",
  className = "",
  padding = "p-4 sm:p-6",
  rounded = "",
}) {
  if (!src) {
    return (
      <div
        className={`relative ${aspect} ${rounded} ${className} bg-gradient-to-br from-orange-100 to-amber-100 dark:from-zinc-800 dark:to-zinc-900 flex items-center justify-center overflow-hidden`}
      >
        <span className="text-orange-600 font-black text-xl sm:text-2xl">PSX:OG</span>
      </div>
    );
  }

  return (
    <div className={`relative ${aspect} ${rounded} ${className} overflow-hidden`}>
      {/* Blurred background layer (lighter blur for a more visible aesthetic) */}
      <div
        className="absolute inset-0 scale-110 blur-lg bg-center bg-cover"
        style={{ backgroundImage: `url("${src}")` }}
        aria-hidden="true"
      />
      {/* Subtle dim overlay for contrast */}
      <div className="absolute inset-0 bg-white/5 dark:bg-black/20" aria-hidden="true" />
      {/* Foreground centered image */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`relative w-full h-full object-contain ${padding} drop-shadow-xl`}
      />
    </div>
  );
}
