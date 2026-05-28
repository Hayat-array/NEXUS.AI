"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  Lock,
  Mail,
  Key,
  Calendar,
  CreditCard,
  ChevronRight,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function AdminForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = Input recovery details, 2 = Verify recovery OTP

  // Form Fields
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // OTP Fields
  const [otpCode, setOtpCode] = useState("");
  const [otpNotice, setOtpNotice] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRequestRecovery = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      if (!email || !dob || !aadhaar || !newPassword) {
        throw new Error("All fields are required");
      }
      if (newPassword.length < 6) {
        throw new Error("Password must be at least 6 characters");
      }
      if (aadhaar.length !== 12 || !/^\d+$/.test(aadhaar)) {
        throw new Error("Aadhaar Number must be a valid 12-digit number");
      }

      const response = await fetch("/api/auth/admin-forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, dob, aadhaar, newPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Identity verification failed");
      }

      setOtpNotice(
        `✓ Identity Verified successfully! A one-shot password reset security OTP has been dispatched to ${email}. Please enter the code below to finalize password reset.`
      );
      setStep(2);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      if (!otpCode || otpCode.length !== 6) {
        throw new Error("Please enter a valid 6-digit verification code");
      }

      const response = await fetch("/api/auth/admin-reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed");
      }

      // Success, redirect to login
      alert("Password updated successfully! Please sign in with your new credentials.");
      router.push("/login?tab=admin");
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

        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-red-600/5 rounded-full blur-[120px] animate-pulse" />
        <div
          className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-[120px] animate-pulse"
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
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-red-500/20 bg-red-500/5 text-red-400 text-[11px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> High-Security Recovery Console
            </div>
            <h2 className="text-4xl xl:text-5xl font-display font-black text-stone-100 leading-tight">
              Administrator<br />
              <span style={{ background: "linear-gradient(135deg, #f87171, #ef4444, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Credential Recovery
              </span>
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed max-w-md">
              Authorized System Directors can securely recover dashboard access credentials utilizing Indian Aadhaar Card cryptographic matching and Date of Birth credentials verification.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-xs text-stone-400 font-mono">
          © 2026 NEXUS.AI · Restricted Operations Area
        </div>
      </div>

      {/* Right Panel - Recovery Interface */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-12 xl:px-16 py-12 relative overflow-y-auto bg-slate-900 text-white">
        <div className="relative z-10 w-full max-w-[30rem] mx-auto">
          {/* Back button */}
          <Link
            href="/login?tab=admin"
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white uppercase tracking-wider transition-colors"
          >
            ← Back to Admin Login
          </Link>

          {step === 1 ? (
            <>
              {/* Header */}
              <div className="mb-8 space-y-1.5">
                <h1 className="text-3xl font-display font-black text-white leading-tight">
                  Recover Terminal
                </h1>
                <p className="text-sm text-gray-400">
                  Verify identity parameters to configure a new password
                </p>
              </div>

              {/* Secure Advisory */}
              <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5 flex items-start gap-3 mb-6">
                <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black text-red-400 uppercase tracking-wider">
                    Secured Action
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    This terminal is restricted. All validation attempts, including failed matches, are permanently registered.
                  </p>
                </div>
              </div>

              {/* Error Box */}
              {errorMsg && (
                <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-semibold mb-6 flex items-start gap-2">
                  <span className="shrink-0 mt-0.5">✖</span>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Recovery Form */}
              <form onSubmit={handleRequestRecovery} className="space-y-4">
                {/* Admin Email */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Registered Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@ai.com"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50 transition-all"
                    />
                  </div>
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
                        className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50 transition-all"
                      />
                    </div>
                  </div>

                  {/* 12-digit Aadhaar Card */}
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
                        className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl text-sm font-black text-white bg-gradient-to-r from-red-600 to-purple-600 shadow-lg shadow-red-500/25 hover:scale-[1.02] active:scale-95 transition-all mt-4 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin" />
                  ) : (
                    <>
                      Verify Identity &amp; Send OTP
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
                  Verify Recovery
                </h1>
                <p className="text-sm text-gray-400">
                  Enter the recovery security key to reset your credentials
                </p>
              </div>

              {/* OTP Notice */}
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

              <form onSubmit={handleResetPassword} className="space-y-6">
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
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-11 pr-4 py-4 text-2xl font-black tracking-[0.5em] text-center text-white placeholder-gray-700 focus:outline-none focus:border-red-500/50 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl text-sm font-black text-white bg-gradient-to-r from-red-600 to-purple-600 shadow-lg shadow-red-500/25 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin" />
                  ) : (
                    <>
                      Confirm &amp; Reset Password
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
