"use client";

import React, { useRef } from "react";
import { Upload } from "lucide-react";

const defaultPresets = [
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=256",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256",
];

export default function ProfileImagePicker({
  value,
  onChange,
  label = "Profile Photo",
  description = "Paste an image URL or upload a file below.",
  placeholder = "https://images.unsplash.com/photo-...",
  fallbackImage = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
  presets = defaultPresets,
}) {
  const fileInputRef = useRef(null);

  const commitImage = (nextValue) => {
    onChange(nextValue);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const resetInput = () => {
      event.target.value = "";
    };

    if (!file.type.startsWith("image/")) {
      resetInput();
      return;
    }

    try {
      if (typeof createImageBitmap === "function" && typeof document !== "undefined") {
        const bitmap = await createImageBitmap(file);
        const maxDimension = 512;
        const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));

        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Canvas context unavailable");
        }

        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        commitImage(canvas.toDataURL("image/jpeg", 0.88));
      } else {
        throw new Error("Bitmap unavailable");
      }
    } catch (error) {
      const reader = new FileReader();
      reader.onload = () => {
        commitImage(reader.result);
      };
      reader.readAsDataURL(file);
    } finally {
      resetInput();
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-white/5 bg-white/5 p-4">
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <div className="absolute inset-0 rounded-full bg-cyber-secondary/20 blur-md" />
          <img
            src={value || fallbackImage}
            alt={label}
            className="relative w-16 h-16 rounded-full border-2 border-cyber-secondary object-cover shadow-neon-cyan"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">{label}</label>
          <p className="text-[10px] text-gray-500 leading-relaxed">{description}</p>
        </div>
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => commitImage(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary transition-colors"
      />

      <div className="grid grid-cols-1 gap-3">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-cyber-secondary/20 bg-cyber-secondary/10 text-cyber-secondary text-[11px] font-bold hover:bg-cyber-secondary/15 transition-colors"
        >
          <Upload className="w-4 h-4" /> Upload New Photo
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />

        <div className="grid grid-cols-3 gap-2">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => commitImage(preset)}
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 aspect-square"
            >
              <img src={preset} alt="Avatar preset" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <span className="absolute inset-0 ring-1 ring-inset ring-white/10 group-hover:ring-cyber-secondary/40 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
