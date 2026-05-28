"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Flame,
  ChevronRight,
  Activity,
  GraduationCap,
  ExternalLink,
  TrendingUp,
  Clock,
  Star,
  Zap,
} from "lucide-react";

// Real SVG logos for AI companies
const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const OpenAILogo = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/>
  </svg>
);

const AnthropicLogo = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
    <path d="M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-3.654 0H6.57L0 20h3.603l1.357-3.415h6.85l1.358 3.415h3.603L10.173 3.52zM6.48 13.31l2.327-5.855 2.328 5.855H6.48z"/>
  </svg>
);

const MetaLogo = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
    <path d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973.295 1.234 1.046 2.816 2.694 2.816.954 0 1.538-.283 2.258-1.176l.38-.453.33.45c.916 1.23 1.696 1.179 2.3 1.179 1.637 0 2.442-1.458 2.7-2.816.24-1.237.28-2.51.28-3.603 0-1.19-.15-2.513-.44-3.705C10.52 6.07 9.1 4.03 6.914 4.03zm9.953-.14c-1.268 0-2.57.678-3.617 1.97-.895 1.104-1.706 2.836-1.706 5.173 0 1.063.082 2.05.298 2.93.354 1.423 1.24 3.285 3.025 3.285.696 0 1.226-.194 1.634-.554l.438-.378.326.49c.615.925 1.367 1.18 2.108 1.18.73 0 1.49-.265 2.127-1.17l.38-.54.436.478c.597.658 1.133.788 1.617.788.62 0 1.068-.234 1.427-.596.44-.447.733-1.139.733-2.064 0-1.58-.628-3.21-1.395-4.616-.767-1.407-1.76-2.572-2.614-3.204-.852-.63-1.62-.83-2.278-.83h-.518zm-9.966 1.35c1.578 0 2.65 1.802 3.004 3.428.255 1.167.354 2.408.354 3.565 0 1.07-.043 2.27-.246 3.323-.203 1.053-.694 1.805-1.49 1.805-.478 0-.876-.244-1.417-1.025l-.38-.551-.378.552c-.457.666-.894.895-1.356.895-.543 0-.914-.358-1.178-1.162-.264-.803-.35-1.944-.35-3.095 0-2.314.633-4.67 1.758-5.972.73-.844 1.508-1.763 1.679-1.763zM16.868 5.24c.515 0 1.09.198 1.766.684.676.485 1.536 1.527 2.227 2.786.69 1.258 1.262 2.747 1.262 4.076 0 .686-.187 1.101-.395 1.31-.208.208-.483.28-.767.28-.276 0-.487-.075-.713-.287l-.448-.43-.38.49c-.593.765-1.15 1.007-1.737 1.007-.622 0-1.102-.28-1.637-.977l-.41-.534-.418.527c-.371.469-.74.586-1.1.586-.853 0-1.47-1.055-1.74-2.18-.215-.887-.285-1.82-.285-2.81 0-2.16.76-3.66 1.517-4.619.756-.96 1.544-1.41 2.257-1.41z"/>
  </svg>
);

const MicrosoftLogo = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
    <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"/>
  </svg>
);

const MistralLogo = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
    <path d="M0 0h4v4H0V0zm6.667 0h4v4h-4V0zm6.666 0h4v4h-4V0zm6.667 0h4v4h-4V0zM0 6.667h4v4H0v-4zm13.333 0h4v4h-4v-4zM0 13.333h4v4H0v-4zm6.667 0h4v4h-4v-4zm6.666 0h4v4h-4v-4zm6.667 0h4v4h-4v-4zM0 20h4v4H0v-4zm6.667 0h4v4h-4V20zm13.333 0h4v4h-4V20z"/>
  </svg>
);

const trendingModels = [
  {
    name: "Gemini 2.5 Pro",
    developer: "Google DeepMind",
    type: "Reasoning Multimodal LLM",
    LogoComponent: GoogleLogo,
    status: "🔥 Top Rated",
    statusColor: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    description: "Google's most powerful model with breakthrough thinking capabilities. Features a 1M token context window, native multimodal reasoning across text, code, images, audio and video.",
    capabilities: ["1M Token Context", "Deep Think Mode", "Native Code Execution", "Video & Audio Understanding"],
    benchmark: "#1 LMSys Chatbot Arena",
    gradient: "from-blue-600 via-indigo-500 to-cyan-400",
    glowColor: "rgba(6,182,212,0.15)",
    accentColor: "text-cyan-400",
    borderColor: "border-cyan-500/20",
    bgColor: "bg-cyan-500/5",
    logoColor: "text-white",
    badgeGradient: "from-blue-600 to-cyan-500",
    releaseDate: "May 2026",
    trending: 98,
  },
  {
    name: "GPT-4o Omni",
    developer: "OpenAI",
    type: "End-to-End Multimodal",
    LogoComponent: OpenAILogo,
    status: "⚡ Top Tier",
    statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    description: "A single unified model trained natively on voice, vision, and text. GPT-4o delivers conversational responses in 232ms, mimicking the natural pace of human conversation with emotional awareness.",
    capabilities: ["Unified Neural Stream", "Emotional Voice Synthesis", "Real-time Vision API", "Advanced Reasoning"],
    benchmark: "232ms Response Time",
    gradient: "from-emerald-500 via-teal-400 to-cyan-500",
    glowColor: "rgba(16,185,129,0.15)",
    accentColor: "text-emerald-400",
    borderColor: "border-emerald-500/20",
    bgColor: "bg-emerald-500/5",
    logoColor: "text-white",
    badgeGradient: "from-emerald-600 to-teal-500",
    releaseDate: "2024",
    trending: 95,
  },
  {
    name: "Claude 3.7 Sonnet",
    developer: "Anthropic",
    type: "Advanced Reasoning & Code",
    LogoComponent: AnthropicLogo,
    status: "🧠 Heavy Use",
    statusColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    description: "Anthropic's most intelligent model with extended thinking and hybrid reasoning modes. Sets new benchmarks in software engineering, graduate-level reasoning, and agentic task execution.",
    capabilities: ["Extended Thinking Mode", "Agentic Task Execution", "92% SWE-Bench Score", "200K Context Window"],
    benchmark: "92% Software Engineering",
    gradient: "from-orange-500 via-amber-400 to-yellow-500",
    glowColor: "rgba(245,158,11,0.15)",
    accentColor: "text-amber-400",
    borderColor: "border-amber-500/20",
    bgColor: "bg-amber-500/5",
    logoColor: "text-[#c96442]",
    badgeGradient: "from-orange-600 to-amber-500",
    releaseDate: "Feb 2026",
    trending: 92,
  },
  {
    name: "Llama 4 Scout",
    developer: "Meta AI",
    type: "Open-Source Multimodal",
    LogoComponent: MetaLogo,
    status: "🌐 Open Source",
    statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    description: "Meta's latest frontier open-weights model with a 10M token context window and mixture-of-experts architecture. Runs locally on consumer hardware with state-of-the-art open-source performance.",
    capabilities: ["10M Token Context", "17B Active Parameters", "Mixture-of-Experts", "Local Deployment"],
    benchmark: "Open-Source SOTA 2026",
    gradient: "from-blue-600 via-indigo-600 to-purple-500",
    glowColor: "rgba(59,130,246,0.15)",
    accentColor: "text-blue-400",
    borderColor: "border-blue-500/20",
    bgColor: "bg-blue-500/5",
    logoColor: "text-[#0866FF]",
    badgeGradient: "from-blue-600 to-indigo-600",
    releaseDate: "Apr 2026",
    trending: 88,
  },
  {
    name: "Copilot + GPT-4.1",
    developer: "Microsoft & OpenAI",
    type: "Agentic Code Intelligence",
    LogoComponent: MicrosoftLogo,
    status: "💻 Dev Favorite",
    statusColor: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    description: "Next-generation code intelligence with 1M token context, superior long-context following, and advanced agentic coding tasks. Powers GitHub Copilot's latest features with 21% improvement on SWE-bench.",
    capabilities: ["1M Token Codebase", "21% SWE-bench Gain", "GitHub Copilot Native", "Multi-file Editing"],
    benchmark: "21% SWE-bench Gain",
    gradient: "from-violet-600 via-purple-500 to-blue-500",
    glowColor: "rgba(139,92,246,0.15)",
    accentColor: "text-violet-400",
    borderColor: "border-violet-500/20",
    bgColor: "bg-violet-500/5",
    logoColor: "text-[#00a4ef]",
    badgeGradient: "from-violet-600 to-blue-600",
    releaseDate: "Apr 2026",
    trending: 85,
  },
  {
    name: "Mistral Large 2",
    developer: "Mistral AI",
    type: "European Frontier Model",
    LogoComponent: MistralLogo,
    status: "🇪🇺 Open-Weight",
    statusColor: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    description: "Mistral's most capable open-weight model with 123B parameters, multilingual mastery in 80+ languages, best-in-class mathematical reasoning, and function calling for enterprise agent deployments.",
    capabilities: ["123B Parameters", "80+ Languages", "Enterprise Function Calls", "Self-Hostable"],
    benchmark: "123B Open-Weight SOTA",
    gradient: "from-orange-500 via-red-500 to-pink-500",
    glowColor: "rgba(249,115,22,0.15)",
    accentColor: "text-orange-400",
    borderColor: "border-orange-500/20",
    bgColor: "bg-orange-500/5",
    logoColor: "text-[#FF7000]",
    badgeGradient: "from-orange-600 to-red-600",
    releaseDate: "Jul 2024",
    trending: 78,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const getDeveloperLogo = (developer) => {
  const dev = developer?.toLowerCase() || "";
  if (dev.includes("google")) return GoogleLogo;
  if (dev.includes("openai")) return OpenAILogo;
  if (dev.includes("anthropic")) return AnthropicLogo;
  if (dev.includes("meta")) return MetaLogo;
  if (dev.includes("microsoft")) return MicrosoftLogo;
  if (dev.includes("mistral")) return MistralLogo;
  return GoogleLogo;
};

export default function TrendingAIPage() {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchModels() {
      try {
        const res = await fetch("/api/trending");
        if (res.ok) {
          const data = await res.json();
          if (data.models && data.models.length > 0) {
            setModels(data.models);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch dynamic trending models:", err);
      }
      // Fallback
      setModels(trendingModels);
      setLoading(false);
    }
    fetchModels();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 relative">

      {/* Decorative Ambient Orbs */}
      <div className="absolute top-10 left-1/4 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] -z-10 animate-pulse" />
      <div className="absolute bottom-20 right-10 w-[300px] h-[300px] bg-purple-600/5 rounded-full blur-[100px] -z-10" />

      {/* Page Header */}
      <div className="text-center space-y-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-red-500/20 bg-red-500/5 text-red-400 text-[10px] font-bold uppercase tracking-widest"
        >
          <Flame className="w-3.5 h-3.5 animate-bounce" />
          Live Market Telemetry · Updated Daily
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-5xl font-display font-black text-white leading-tight"
        >
          Frontier AI Era:{" "}
          <span className="text-gradient-purple-cyan">Trending Models 2026</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-gray-400 leading-relaxed"
        >
          Stay on the absolute cutting edge. Track real-time intelligence from leading global AI
          labs — Google, OpenAI, Anthropic, Meta, Microsoft & Mistral — and align your skills to
          match these paradigm shifts.
        </motion.p>

        {/* Live Stats Bar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-6 pt-2"
        >
          {[
            { icon: Activity, label: "6 Frontier Models", color: "text-cyan-400" },
            { icon: TrendingUp, label: "Updated Weekly", color: "text-emerald-400" },
            { icon: Clock, label: "2026 Releases", color: "text-amber-400" },
          ].map(({ icon: Icon, label, color }) => (
            <div key={label} className={`flex items-center gap-1.5 text-[11px] font-semibold ${color}`}>
              <Icon className="w-3.5 h-3.5" />
              {label}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Models Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse rounded-3xl border border-white/5 bg-white/5 h-96 flex flex-col justify-between p-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-white/10" />
                  <div className="w-20 h-5 rounded-full bg-white/10" />
                </div>
                <div className="space-y-3">
                  <div className="w-24 h-3 bg-white/10 rounded" />
                  <div className="w-48 h-6 bg-white/10 rounded" />
                  <div className="w-32 h-4 bg-white/10 rounded" />
                </div>
                <div className="h-10 w-full bg-white/10 rounded-xl" />
              </div>
              <div className="w-full h-8 bg-white/10 rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {models.map((model, idx) => {
          const Logo = getDeveloperLogo(model.developer);
          const isHovered = hoveredIdx === idx;

          return (
            <motion.div
              key={idx}
              variants={cardVariants}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`relative rounded-3xl border transition-all duration-500 flex flex-col overflow-hidden cursor-default group ${
                model.borderColor
              } ${model.bgColor} backdrop-blur-sm`}
              style={{
                boxShadow: isHovered ? `0 0 40px ${model.glowColor}` : "none",
              }}
            >
              {/* Top gradient bar */}
              <div className={`h-1 w-full bg-gradient-to-r ${model.badgeGradient} opacity-70`} />

              <div className="p-6 flex flex-col gap-5 flex-1">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  {/* Logo box */}
                  <div className={`w-12 h-12 rounded-2xl border ${model.borderColor} bg-white/5 flex items-center justify-center p-2.5 shrink-0 ${model.logoColor}`}>
                    <Logo />
                  </div>

                  {/* Status badge */}
                  <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${model.statusColor} font-mono shrink-0`}>
                    {model.status}
                  </span>
                </div>

                {/* Meta info */}
                <div className="space-y-0.5">
                  <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider font-mono">{model.developer}</p>
                  <h3 className={`text-xl font-black text-white group-hover:${model.accentColor} transition-colors leading-snug`}>
                    {model.name}
                  </h3>
                  <p className={`text-[10px] font-semibold ${model.accentColor} uppercase tracking-wider`}>{model.type}</p>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-400 leading-relaxed flex-1">
                  {model.description}
                </p>

                {/* Capabilities chips */}
                <div className="space-y-2">
                  <p className="text-[8px] font-black uppercase tracking-widest text-gray-600 font-mono">Core Capabilities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {model.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className={`text-[9px] font-semibold border ${model.borderColor} bg-white/3 text-gray-300 px-2 py-0.5 rounded-lg`}
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Trending Meter */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[8px] font-black uppercase tracking-widest text-gray-600 font-mono flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Hype Score
                    </p>
                    <span className={`text-[10px] font-black ${model.accentColor}`}>{model.trending}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${model.trending}%` }}
                      transition={{ duration: 1.2, delay: idx * 0.1, ease: "easeOut" }}
                      className={`h-full rounded-full bg-gradient-to-r ${model.badgeGradient}`}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-[8px] font-bold text-gray-600 uppercase tracking-wider font-mono">Benchmark</p>
                    <p className="text-[11px] font-black text-white font-mono">{model.benchmark}</p>
                  </div>

                  <Link
                    href="/courses"
                    className={`px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border ${model.borderColor} ${model.bgColor} ${model.accentColor} flex items-center gap-1 group/btn hover:scale-105 transition-transform`}
                  >
                    Learn Skill{" "}
                    <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
      )}

      {/* News Feed Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="p-8 rounded-3xl border border-white/10 bg-white/3 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 max-w-5xl mx-auto"
      >
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-cyan-600/5 -z-10" />

        <div className="space-y-3 text-center md:text-left max-w-2xl">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
            <h3 className="text-base font-black text-white uppercase tracking-wider font-display">
              Weekly AI Integration Pipeline
            </h3>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            As global AI laboratories ship newer paradigms — Google Gemini, OpenAI o3, Anthropic Claude,
            Meta Llama 4 — our faculty designs matching sandboxed modules and launches them straight into
            the live syllabus. New AI = New Skill Modules published every week.
          </p>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
            {["Google Gemini 2.5", "OpenAI o3", "Claude 3.7", "Llama 4"].map((tag) => (
              <span key={tag} className="text-[9px] font-bold text-cyan-400 border border-cyan-500/20 bg-cyan-500/5 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <Link
          href="/courses"
          className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest shadow-neon-cyan hover:scale-105 active:scale-95 transition-transform shrink-0 flex items-center gap-2"
        >
          <GraduationCap className="w-4 h-4" /> Enter AI Classroom
        </Link>
      </motion.div>

      {/* Bottom CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center space-y-4"
      >
        <p className="text-xs text-gray-500">
          <Star className="w-3 h-3 inline text-amber-400 mr-1" />
          All AI model data is sourced from official developer announcements and benchmark leaderboards.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white transition-colors"
        >
          ← Back to Platform Home
        </Link>
      </motion.div>
    </div>
  );
}
