"use client";
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

export default function Toast({ message, type = "success", onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const iconMap = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-cyan-400 shrink-0" />,
  };

  const bgStyles = {
    success: "bg-emerald-950/80 border-emerald-500/20 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.15)]",
    error: "bg-rose-950/80 border-rose-500/20 text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.15)]",
    warning: "bg-yellow-950/80 border-yellow-500/20 text-yellow-100 shadow-[0_0_20px_rgba(234,179,8,0.15)]",
    info: "bg-cyan-950/80 border-cyan-500/20 text-cyan-100 shadow-[0_0_20px_rgba(6,182,212,0.15)]",
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl border backdrop-blur-xl ${bgStyles[type]}`}
      >
        {iconMap[type]}
        <p className="text-xs font-semibold leading-relaxed pr-2">{message}</p>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
