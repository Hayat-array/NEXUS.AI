"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { 
  Brain, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  Database, 
  GraduationCap, 
  Sun, 
  Moon,
  Sparkles
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Theme State
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("nexus_theme") || "dark";
    setTheme(savedTheme);
    if (savedTheme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("nexus_theme", nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 backdrop-blur-md bg-cyber-bg/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="p-2 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl shadow-neon-cyan group-hover:scale-105 transition-transform duration-300">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <span className="font-display text-xl font-black tracking-widest text-white group-hover:text-cyber-secondary transition-colors logo-text">
            NEXUS<span className="text-cyber-primary font-black">.AI</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="/courses" className="text-sm font-medium text-gray-300 hover:text-white hover:shadow-neon-cyan transition-all flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" /> Explore Courses
          </Link>
          <Link href="/trending" className="text-sm font-medium text-gray-300 hover:text-white hover:shadow-neon-cyan transition-all flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-cyber-secondary" /> AI News
          </Link>
          
          {user && (
            <>
              {user.role === "admin" ? (
                <Link href="/admin" className="text-sm font-medium text-cyber-secondary hover:text-white transition-colors flex items-center gap-1.5">
                  <Database className="w-4 h-4" /> Admin Panel
                </Link>
              ) : user.role === "teacher" ? (
                <Link href="/dashboard" className="text-sm font-medium text-cyan-400 hover:text-white transition-colors flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4" /> Teacher Dashboard
                </Link>
              ) : (
                <Link href="/dashboard" className="text-sm font-medium text-cyber-primary hover:text-white transition-colors flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4" /> My Dashboard
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center space-x-4">
          
          {/* Light/Dark Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-400 hover:text-white transition-all shadow-glass flex items-center justify-center mr-2 theme-toggle-btn"
            title={theme === "dark" ? "Toggle Cyber Light Mode" : "Toggle Cyber Dark Mode"}
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-yellow-400" />
            ) : (
              <Moon className="w-4 h-4 text-cyber-primary" />
            )}
          </button>

          {user ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <img
                  src={user.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"}
                  alt="Profile"
                  className="w-9 h-9 rounded-full border border-cyber-secondary shadow-neon-cyan"
                />
                <span className="text-sm font-semibold text-gray-200 user-name">{user.name.split(" ")[0]}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-400 hover:text-red-400 rounded-lg hover:bg-white/5 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/login?tab=login"
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors nav-signin-link"
              >
                Sign In
              </Link>
              <Link
                href="/login?tab=register"
                className="cyber-button px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              >
                Start Learning
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger & theme controls */}
        <div className="md:hidden flex items-center space-x-2">
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-400 hover:text-white"
          >
            {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-cyber-primary" />}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-400 hover:text-white rounded-lg focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 bg-cyber-bg/95 backdrop-blur-xl px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/courses"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-gray-300 hover:bg-white/5 hover:text-white"
          >
            Explore Courses
          </Link>
          <Link
            href="/trending"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-cyber-secondary hover:bg-white/5 hover:text-white"
          >
            AI News
          </Link>
          
          {user && (
            <>
              {user.role === "admin" ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-base font-medium text-cyber-secondary hover:bg-white/5 hover:text-white"
                >
                  Admin Panel
                </Link>
              ) : user.role === "teacher" ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-base font-medium text-cyan-400 hover:bg-white/5 hover:text-white"
                >
                  Teacher Dashboard
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-base font-medium text-cyber-primary hover:bg-white/5 hover:text-white"
                >
                  My Dashboard
                </Link>
              )}
              <div className="border-t border-white/5 my-3 pt-3 flex items-center justify-between px-3">
                <div className="flex items-center space-x-2">
                  <img
                    src={user.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"}
                    alt="Profile"
                    className="w-9 h-9 rounded-full border border-cyber-secondary"
                  />
                  <span className="text-sm font-semibold text-gray-200">{user.name}</span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </>
          )}

          {!user && (
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
              <Link
                href="/login?tab=login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium text-gray-300 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/login?tab=register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center cyber-button px-4 py-2.5 rounded-xl text-sm font-bold text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
