"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  ShieldAlert,
  Brain,
  Lock,
  Mail,
  User as UserIcon,
  Terminal,
  Key,
  GraduationCap,
  BookOpen,
  Sparkles,
  Eye,
  EyeOff,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const { login, user, loading, setUser, loginUser } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("student-login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP Verification States
  const [otpCode, setOtpCode] = useState("");
  const [otpSentMsg, setOtpSentMsg] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const queryTab = searchParams.get("tab");
    if (queryTab === "register") {
      setActiveTab("student-register");
    } else if (queryTab === "admin") {
      setActiveTab("admin-login");
    } else if (queryTab === "teacher") {
      setActiveTab("teacher-login");
    } else {
      setActiveTab("student-login");
    }
  }, [searchParams]);

  useEffect(() => {
    if (loading) return;

    if (user) {
      if (user.role === "admin" || user.role === "teacher") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      if (activeTab === "student-register") {
        if (!name || !email || !password) throw new Error("All fields are required");
        if (password.length < 6) throw new Error("Password must be at least 6 characters");

        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role: "student" }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Registration failed");
        setOtpSentMsg("âœ“ Verification code dispatched to your email successfully.");
        setActiveTab("otp-verify");
      } else if (activeTab === "otp-verify") {
        const response = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp: otpCode }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "OTP verification failed");

        loginUser(data.token, data.user);
        router.push("/dashboard");
      } else if (activeTab === "forgot-password") {
        if (!email) throw new Error("Email address is required");
        const response = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Request failed");
        setOtpSentMsg("âœ“ Password reset OTP sent to your email successfully.");
        setActiveTab("reset-password");
      } else if (activeTab === "reset-password") {
        if (!email || !otpCode || !password) throw new Error("All fields are required");
        const response = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp: otpCode, newPassword: password }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to reset password");
        setOtpSentMsg("");
        setErrorMsg("");
        
        // Auto-login after password recovery
        const res = await login(email, password, "student");
        if (!res.success) {
          setActiveTab("student-login");
          showToast("Password updated successfully! Please sign in.", "success");
        }
      } else {
        const targetRole =
          activeTab === "admin-login"
            ? "admin"
            : activeTab === "teacher-login"
            ? "teacher"
            : "student";
        const res = await login(email, password, targetRole);
        if (!res.success) throw new Error(res.message || "Authentication failed");
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="w-14 h-14 rounded-full border-4 border-t-cyan-400 border-white/10 animate-spin" />
        <p className="text-sm font-display text-cyan-400 animate-pulse tracking-widest font-semibold">SYNCHRONIZING...</p>
      </div>
    );
  }

  const isAdmin = activeTab === "admin-login";
  const isTeacher = activeTab === "teacher-login";
  const isStaff = isAdmin || isTeacher;

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-stretch relative overflow-hidden">

      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative flex-col justify-between p-12 overflow-hidden dark-branding-panel"
        style={{ background: "linear-gradient(135deg, #030712 0%, #0d0a1e 50%, #030a14 100%)" }}>

        {/* Animated grid background */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(rgba(6,182,212,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.6) 1px, transparent 1px)",
            backgroundSize: "60px 60px"
          }} />

        {/* Glowing orbs */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "3s" }} />

        {/* Brand */}
        <Link href="/" className="relative z-10 flex items-center gap-3 w-fit group">
          <div className="p-3 bg-gradient-to-tr from-purple-600 to-cyan-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
            <Brain className="w-7 h-7 text-white" />
          </div>
          <span className="font-display text-2xl font-black text-white tracking-widest">
            NEXUS.AI
          </span>
        </Link>

        {/* Main Pitch */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-400 text-[11px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> India's Premier AI Platform
            </div>
            <h2 className="text-4xl xl:text-5xl font-display font-black text-stone-100 leading-tight drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
              Master AI &amp;<br />
              <span style={{ background: "linear-gradient(135deg, #a78bfa, #7c3aed, #06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Build the Future
              </span>
            </h2>
            <p className="text-stone-100 text-sm leading-relaxed max-w-md">
              Join 45,000+ learners mastering Neural Networks, Deep Learning, Next.js, and Prompt Engineering with India's most advanced AI curriculum.
            </p>
          </div>

          {/* Feature List */}
          <div className="space-y-4">
            {[
              { icon: GraduationCap, text: "20+ Specialized AI & Dev Courses", color: "text-cyan-400" },
              { icon: BookOpen, text: "Project-Based Learning with Certificates", color: "text-purple-400" },
              { icon: Sparkles, text: "Live AI Trending News & Updates", color: "text-amber-400" },
            ].map(({ icon: Icon, text, color }) => (
              <div key={text} className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-stone-100 font-medium">{text}</span>
              </div>
            ))}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/5">
            {[
              { val: "45K+", label: "Students" },
              { val: "₹299", label: "Starting" },
              { val: "99%", label: "Rating" },
            ].map(({ val, label }) => (
              <div key={label} className="text-center">
                <p className="text-xl font-black text-white font-display">{val}</p>
                <p className="text-[10px] text-stone-300 uppercase tracking-wider font-bold">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom footer note */}
        <div className="relative z-10 text-xs text-stone-300 font-mono">
          © 2026 NEXUS.AI · Hayat Ali · All Rights Reserved
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-12 xl:px-16 py-12 relative overflow-y-auto overflow-x-hidden bg-slate-50 text-slate-900">

        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02]"
          style={{
            backgroundImage: "linear-gradient(rgba(15,23,42,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.12) 1px, transparent 1px)",
            backgroundSize: "40px 40px"
          }} />

        <div className="relative z-10 w-full max-w-[32rem] mx-auto">

          {/* Mobile brand */}
          <div className="lg:hidden mb-8 flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-purple-600 to-cyan-500 rounded-xl">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-lg font-black text-slate-900 dark:text-white tracking-widest">
              NEXUS<span className="text-cyan-600 dark:text-cyan-400">.AI</span>
            </span>
          </div>

          {/* Tab Switcher */}
          {activeTab !== "otp-verify" && activeTab !== "forgot-password" && activeTab !== "reset-password" ? (
            <div className="flex gap-1 p-1 rounded-2xl border border-slate-300 bg-white mb-8 dark:border-white/8 dark:bg-white/3">
              {[
                { id: "student-login", label: "Sign In" },
                { id: "student-register", label: "Sign Up" },
                { id: "teacher-login", label: "Teacher", icon: GraduationCap },
                { id: "admin-login", label: "Admin", icon: Terminal },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { setErrorMsg(""); setActiveTab(id); }}
                  className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    activeTab === id
                      ? id === "admin-login" || id === "teacher-login"
                        ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg"
                        : "bg-gradient-to-r from-purple-700 to-purple-600 text-white shadow-lg"
                      : "text-slate-500 hover:text-slate-800 dark:text-gray-500 dark:hover:text-gray-300"
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {label}
                </button>
              ))}
            </div>
          ) : (
            (activeTab === "forgot-password" || activeTab === "reset-password") && (
              <button
                type="button"
                onClick={() => { setErrorMsg(""); setActiveTab("student-login"); }}
                className="mb-6 inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900 dark:text-gray-500 dark:hover:text-white uppercase tracking-wider transition-colors"
              >
                â† Back to Sign In
              </button>
            )
          )}

          {/* Header */}
          <div className="mb-8 space-y-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-display font-black text-slate-900 leading-tight break-words">
              {activeTab === "student-login" && "Welcome Back"}
              {activeTab === "student-register" && "Create Account"}
              {activeTab === "teacher-login" && "Teacher Console"}
              {activeTab === "admin-login" && "Admin Terminal"}
              {activeTab === "otp-verify" && "Verify Email"}
              {activeTab === "forgot-password" && "Recover Password"}
              {activeTab === "reset-password" && "Reset Password"}
            </h1>
            <p className="text-sm text-slate-600 dark:text-gray-500">
              {activeTab === "student-login" && "Sign in to your NEXUS.AI account"}
              {activeTab === "student-register" && "Join India's premier AI learning platform"}
              {activeTab === "teacher-login" && "Authorized teacher access for course publishing"}
              {activeTab === "admin-login" && "Restricted access Â· Authorized personnel only"}
              {activeTab === "otp-verify" && "Enter the 6-digit code sent to your email"}
              {activeTab === "forgot-password" && "Request an OTP verification code to reset credentials"}
              {activeTab === "reset-password" && "Input verification code and configure your new secure password"}
            </p>
          </div>

          {/* Admin Warning */}
          {isStaff && (
            <div className="p-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 flex items-start gap-3 mb-6">
              <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-black text-cyan-400 uppercase tracking-wider">Secured Gateway</p>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                  All authorization attempts are logged on cluster records.
                </p>
              </div>
            </div>
          )}

          {/* OTP Success */}
          {activeTab === "otp-verify" && otpSentMsg && (
            <div className="p-4 rounded-2xl border border-green-500/20 bg-green-500/5 text-green-400 text-xs font-semibold mb-6 leading-relaxed">
              {otpSentMsg}
            </div>
          )}

          {/* Error */}
          {errorMsg && (
            <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-semibold mb-6 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">âœ•</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {activeTab === "forgot-password" ? (
              /* Forgot Password Email Request */
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all"
                  />
                </div>
              </div>
            ) : activeTab === "reset-password" ? (
              /* Reset Password Execution Form */
              <>
                {/* Email (readonly helper / verify) */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all"
                    />
                  </div>
                </div>

                {/* 6-Digit Code */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">6-Digit Verification Code</label>
                  <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      className="w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all text-center tracking-[0.2em] font-bold"
                    />
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                      className="w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-12 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 dark:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            ) : activeTab !== "otp-verify" ? (
              <>
                {/* Role Switcher for Registration */}
                {/* Name field (register only) */}
                {activeTab === "student-register" && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all"
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isStaff ? "you@company.com" : "you@example.com"}
                      className={`w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none transition-all ${
                        isStaff ? "focus:border-cyan-500/50" : "focus:border-purple-500/50"
                      } focus:bg-white/8`}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                      className={`w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-12 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-600 focus:outline-none transition-all ${
                        isStaff ? "focus:border-cyan-500/50" : "focus:border-purple-500/50"
                      } focus:bg-white/8`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 dark:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password Link */}
                {activeTab === "student-login" && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => { setErrorMsg(""); setOtpSentMsg(""); setActiveTab("forgot-password"); }}
                      className="text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors uppercase tracking-wider"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
                {(activeTab === "teacher-login" || activeTab === "admin-login") && (
                  <div className="flex justify-between pt-1 text-xs">
                    <Link href="/staff-signup" className="text-cyan-600 hover:underline font-semibold">
                      Staff Signup
                    </Link>
                    {activeTab === "admin-login" && (
                      <Link href="/admin-forgot-password" className="text-purple-600 hover:underline font-semibold">
                        Admin Forgot Password
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* OTP Input */
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">6-Digit Verification Code</label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-600" />
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full bg-white border border-slate-300 rounded-xl dark:bg-white/5 dark:border-white/8 pl-11 pr-4 py-4 text-2xl font-black tracking-[0.5em] text-center text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-700 focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                </div>
                </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-4 rounded-xl text-sm font-black text-white transition-all mt-2 flex items-center justify-center gap-2 relative overflow-hidden group ${
                submitting ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02] active:scale-95"
              } ${
                isAdmin
                  ? "bg-gradient-to-r from-cyan-600 to-blue-600 shadow-lg shadow-cyan-500/25"
                  : "bg-gradient-to-r from-purple-700 to-violet-600 shadow-lg shadow-purple-500/25"
              }`}
            >
              {/* Shimmer */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              {submitting ? (
                <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin" />
              ) : (
                <>
                  {activeTab === "student-login" && "Sign In"}
                  {activeTab === "student-register" && "Create Account & Send OTP"}
                  {activeTab === "teacher-login" && "Open Teacher Console"}
                  {activeTab === "admin-login" && "Unlock Admin Terminal"}
                  {activeTab === "otp-verify" && "Verify & Activate Account"}
                  {activeTab === "forgot-password" && "Send Recovery OTP"}
                  {activeTab === "reset-password" && "Update Password & Sign In"}
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* WhatsApp Support */}
          <a
            href="https://wa.me/919571528101"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400 text-xs font-bold hover:bg-green-500/10 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp Support: +91 9571528101
          </a>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="w-14 h-14 rounded-full border-4 border-t-cyan-400 border-white/10 animate-spin" />
        <p className="text-sm font-display text-cyan-400 animate-pulse tracking-widest font-semibold">LOADING...</p>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
