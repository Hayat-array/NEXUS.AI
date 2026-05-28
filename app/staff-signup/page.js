"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  Lock,
  Mail,
  User as UserIcon,
  Terminal,
  Key,
  GraduationCap,
  Calendar,
  CreditCard,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function StaffSignup() {
  const router = useRouter();
  const { loginUser } = useAuth();
  const [activeTab, setActiveTab] = useState("teacher"); // 'teacher' or 'admin'
  const [step, setStep] = useState(1); // 1 = Registration form, 2 = OTP verification

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dob, setDob] = useState("");
  const [aadhaar, setAadhaar] = useState("");

  // OTP Fields
  const [otpCode, setOtpCode] = useState("");
  const [otpNotice, setOtpNotice] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      if (!name || !email || !password) {
        throw new Error("All fields are required");
      }
      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters");
      }

      const bodyData = {
        name,
        email,
        password,
        role: activeTab,
      };

      if (activeTab === "admin") {
        if (!dob || !aadhaar) {
          throw new Error("Date of Birth and Aadhaar Number are required for Admin onboarding");
        }
        if (aadhaar.length !== 12 || !/^\d+$/.test(aadhaar)) {
          throw new Error("Aadhaar Number must be a valid 12-digit number");
        }
        bodyData.dob = dob;
        bodyData.aadhaar = aadhaar;
      }

      const response = await fetch("/api/auth/staff-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      if (data.message === "approval_pending") {
        setOtpNotice(
          `🛡️ Security Gate: Registration requires approval from an active System Administrator. A security OTP code has been dispatched to ${data.adminEmail}. Please retrieve this code from them to finalize onboarding.`
        );
      } else {
        setOtpNotice(
          `✓ Verification code has been dispatched to your email address: ${email}`
        );
      }

      setStep(2);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      if (!otpCode || otpCode.length !== 6) {
        throw new Error("Please enter a valid 6-digit verification code");
      }

      const response = await fetch("/api/auth/staff-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Verification failed");
      }

      // Save session with session synchronizer
      loginUser(data.token, data.user);

      router.push("/admin");
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-stretch relative overflow-hidden bg-slate-950">
      {/* Left Panel - Premium Branding */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative flex-col justify-between p-12 overflow-hidden dark-branding-panel"
        style={{ background: "linear-gradient(135deg, #030712 0%, #0d0a1e 50%, #030a14 100%)" }}
      >
        {/* Decorative Grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,182,212,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.6) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Ambient Glow */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse" />
        <div
          className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[120px] animate-pulse"
          style={{ animationDelay: "3s" }}
        />

        <Link href="/" className="relative z-10 flex items-center gap-3 w-fit group">
          <div className="p-3 bg-gradient-to-tr from-purple-600 to-cyan-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
            <Brain className="w-7 h-7 text-white" />
          </div>
          <span className="font-display text-2xl font-black text-white tracking-widest">
            NEXUS.<span className="text-cyan-400">AI</span>
          </span>
        </Link>

        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-400 text-[11px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Staff Registry Panel
            </div>
            <h2 className="text-4xl xl:text-5xl font-display font-black text-stone-100 leading-tight">
              Onboard &amp; Authorize<br />
              <span style={{ background: "linear-gradient(135deg, #a78bfa, #7c3aed, #06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Nexus Operations
              </span>
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed max-w-md">
              Secure portal for designated Teachers and System Administrators to coordinate curriculum, support tickets, and student intelligence dashboards.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: GraduationCap, text: "Course Syllabus Creation & Management", color: "text-cyan-400" },
              { icon: ShieldCheck, text: "Multi-Admin Cryptographic Signatures", color: "text-purple-400" },
              { icon: Terminal, text: "Live Revenue & Performance Analytics", color: "text-amber-400" },
            ].map(({ icon: Icon, text, color }) => (
              <div key={text} className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-stone-200 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-stone-400 font-mono">
          © 2026 NEXUS.AI · Authorized Staff Portal
        </div>
      </div>

      {/* Right Panel - Dynamic Forms */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-12 xl:px-16 py-12 relative overflow-y-auto bg-slate-900 text-white">
        <div className="relative z-10 w-full max-w-[30rem] mx-auto">
          {/* Back button */}
          <Link
            href="/login"
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white uppercase tracking-wider transition-colors"
          >
            ← Back to Login
          </Link>

          {step === 1 ? (
            <>
              {/* Header */}
              <div className="mb-8 space-y-1.5">
                <h1 className="text-3xl font-display font-black text-white leading-tight">
                  Staff Onboarding
                </h1>
                <p className="text-sm text-gray-400">
                  Register your account to manage academic pipelines
                </p>
              </div>

              {/* Custom Switcher */}
              <div className="flex gap-1 p-1 rounded-2xl border border-white/8 bg-white/5 mb-8">
                {[
                  { id: "teacher", label: "Teacher Profile", icon: GraduationCap },
                  { id: "admin", label: "Administrator", icon: Terminal },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setErrorMsg("");
                      setActiveTab(id);
                    }}
                    className={`flex-1 py-3 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                      activeTab === id
                        ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg"
                        : "text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Error Box */}
              {errorMsg && (
                <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-semibold mb-6 flex items-start gap-2">
                  <span className="shrink-0 mt-0.5">✖</span>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSignup} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Prof. Hayat Ali"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>

                {/* Admin Specific Fields */}
                {activeTab === "admin" && (
                  <>
                    <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 mb-4">
                      <p className="text-[10px] font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        ⚠️ Security Checkpoint Required
                      </p>
                      <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                        To register as a System Director, Indian Aadhaar Card and Date of Birth validation is required. For privacy, only the last 4 digits of your Aadhaar are saved.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Date of Birth */}
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          Date of Birth
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="date"
                            required
                            value={dob}
                            onChange={(e) => setDob(e.target.value)}
                            className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                          />
                        </div>
                      </div>

                      {/* Aadhaar Card */}
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          12-Digit Aadhaar
                        </label>
                        <div className="relative">
                          <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="text"
                            maxLength={12}
                            required
                            value={aadhaar}
                            onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
                            placeholder="000000000000"
                            className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl text-sm font-black text-white bg-gradient-to-r from-cyan-600 to-blue-600 shadow-lg shadow-cyan-500/25 hover:scale-[1.02] active:scale-95 transition-all mt-4 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin" />
                  ) : (
                    <>
                      Submit Request &amp; Send OTP
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              {/* Step 2 - Verification */}
              <div className="mb-8 space-y-1.5">
                <h1 className="text-3xl font-display font-black text-white leading-tight">
                  Verify Identity
                </h1>
                <p className="text-sm text-gray-400">
                  Enter the security key to synchronize your profile
                </p>
              </div>

              {/* OTP Notice Banners */}
              {otpNotice && (
                <div className="p-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 text-cyan-400 text-xs font-semibold mb-6 leading-relaxed">
                  {otpNotice}
                </div>
              )}

              {/* Error Box */}
              {errorMsg && (
                <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-semibold mb-6 flex items-start gap-2">
                  <span className="shrink-0 mt-0.5">✖</span>
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 text-center">
                    6-Digit Security OTP Key
                  </label>
                  <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="000000"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-4 text-2xl font-black tracking-[0.5em] text-center text-white placeholder-gray-700 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl text-sm font-black text-white bg-gradient-to-r from-cyan-600 to-blue-600 shadow-lg shadow-cyan-500/25 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin" />
                  ) : (
                    <>
                      Verify &amp; Activate Panel
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
