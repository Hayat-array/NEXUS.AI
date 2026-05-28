"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Brain, Send, Mail, MessageSquare, ShieldCheck, Heart } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="relative mt-24 border-t border-white/5 bg-cyber-bg/80 backdrop-blur-md z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-lg">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-lg font-black tracking-widest text-white">
                NEXUS<span className="text-cyber-primary">.AI</span>
              </span>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed">
              Pioneering futuristic digital education. Master artificial intelligence, machine learning, and advanced development paradigms with interactive instruction.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-sm font-bold text-white font-display tracking-wider mb-4">PLATFORM</h4>
            <ul className="space-y-2.5 text-xs text-gray-400 font-semibold">
              <li>
                <Link href="/courses" className="hover:text-cyber-secondary transition-colors">
                  Explore Courses
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-cyber-primary transition-colors">
                  Enroll/Register
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-cyber-secondary transition-colors">
                  Free Resources
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-bold text-white font-display tracking-wider mb-4">DIRECT SUPPORT</h4>
            <ul className="space-y-3 text-xs text-gray-400">
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-cyber-secondary" />
                <a href="mailto:support@nexusai.com" className="hover:text-white transition-colors font-semibold">
                  support@nexusai.com
                </a>
              </li>
              <li>
                {/* WhatsApp Interactive Button */}
                <a
                  href="https://wa.me/919571528101?text=Hello%20NEXUS.AI%20Support!%20I%20need%20help%20with%20a%20course%20or%20payment."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500 hover:text-white rounded-xl transition-all duration-300 font-semibold text-[11px]"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp: +91 9571528101
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-bold text-white font-display tracking-wider mb-4">NEURAL NEWSLETTER</h4>
            <p className="text-xs text-gray-400 mb-3 leading-relaxed">
              Subscribe to receive updates on upcoming Generative AI releases.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="flex-1 bg-white/5 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-cyber-primary transition-colors"
              />
              <button
                type="submit"
                className="p-2.5 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-white hover:scale-105 active:scale-95 transition-all shadow-neon-cyan"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            {subscribed && (
              <p className="text-[10px] text-cyber-secondary font-bold mt-2 animate-pulse">
                ✓ System Sync Successful! Subscribed.
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between text-gray-500 text-[11px] font-semibold">
          <p>© {new Date().getFullYear()} NEXUS AI Platform. All rights reserved.</p>
          <div className="flex items-center space-x-1 mt-4 sm:mt-0">
            <ShieldCheck className="w-4 h-4 text-cyber-secondary" />
            <span>Cryptography Secured Platform</span>
            <span className="mx-2">|</span>
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-current" />
          </div>
        </div>
      </div>
    </footer>
  );
}
