"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  ArrowRight, 
  Code, 
  BrainCircuit, 
  Users, 
  BookOpen, 
  Award, 
  ChevronDown, 
  MessageCircle, 
  Send,
  Milestone,
  Check,
  Zap
} from "lucide-react";

export default function Home() {
  // Typing animation states
  const typingWords = ["Neural Networks", "Next.js Web Apps", "Prompt Engineering", "Large Language Models"];
  const [currentWordIdx, setCurrentWordIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer;
    const currentWord = typingWords[currentWordIdx];
    const speed = isDeleting ? 40 : 100;

    if (!isDeleting && displayedText === currentWord) {
      // Pause before deleting
      timer = setTimeout(() => setIsDeleting(true), 1500);
    } else if (isDeleting && displayedText === "") {
      setIsDeleting(false);
      setCurrentWordIdx((prev) => (prev + 1) % typingWords.length);
    } else {
      timer = setTimeout(() => {
        setDisplayedText(
          isDeleting
            ? currentWord.substring(0, displayedText.length - 1)
            : currentWord.substring(0, displayedText.length + 1)
        );
      }, speed);
    }
    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, currentWordIdx]);

  // Roadmap active steps
  const [activeRoadmapStep, setActiveRoadmapStep] = useState(0);
  const roadmapSteps = [
    {
      title: "1. Beginner Foundations",
      subtitle: "Basic Syntax & Tools",
      skills: ["HTML5 & CSS3 Flexbox", "JavaScript (ES6+)", "Python Programming Syntax", "Basic Command Line & Git"],
      gradient: "from-blue-500 to-cyan-400",
      details: "Your journey starts here. Understand how the web works, build layouts, write core computational scripts, and acquire foundational coding methodologies.",
    },
    {
      title: "2. Intermediate Frameworks",
      subtitle: "Component Architecture",
      skills: ["React & Next.js App Router", "REST & GraphQL API Routes", "Database Schemas (MongoDB/SQL)", "AI Integration Basics"],
      gradient: "from-cyan-400 to-cyber-primary",
      details: "Step into modern full-stack development. Build highly responsive component structures, configure backend server controllers, and integrate local databases.",
    },
    {
      title: "3. Advanced AI & Core ML",
      subtitle: "Neural Modeling",
      skills: ["Supervised & Unsupervised Learning", "Deep Learning Backpropagation", "PyTorch & Tensor Processing", "Generative AI Prompt Tuning"],
      gradient: "from-cyber-primary to-pink-500",
      details: "Unlock cognitive computing. Program algorithms to read patterns, train neural layers in Python, configure weights, and customize Large Language Models.",
    },
    {
      title: "4. Practical Production Prep",
      subtitle: "Scale & Deployment",
      skills: ["Real-world Capstone Portfolios", "Cloud Deployments & Docker", "System Architecture & Security", "Mock Tech Interview Bootcamps"],
      gradient: "from-pink-500 to-orange-400",
      details: "Complete your professional arsenal. Deploy your AI programs to production, master code security checks, build a multi-agent dashboard, and nail developer interviews.",
    },
  ];

  // FAQ Accordion State
  const [openFaqIdx, setOpenFaqIdx] = useState(null);
  const faqs = [
    {
      q: "Do I need math prerequisites to learn Artificial Intelligence?",
      a: "No! Our curriculum starts with foundational intuition-based concepts and builds up. Any statistical or linear algebra principles are taught inside our modules with practical code scripts.",
    },
    {
      q: "Are the courses self-paced or live structured?",
      a: "The platform offers structured self-paced modules, supplemented with live weekly doubt classes. Instructors hold direct review sessions every Saturday, and notifications are sent straight to your Student Dashboard.",
    },
    {
      q: "How do cryptographic certificates work here?",
      a: "Upon completing all video lessons in a course, our backend issues a SHA-256 secure certificate containing a unique hash. This hash is permanent, verified, and can be shared directly to LinkedIn.",
    },
    {
      q: "Can I upgrade from free modules to full cohorts later?",
      a: "Yes! You can explore free introductory courses, build confidence, and choose to upgrade to premium masterclasses to access source code and advanced modules.",
    },
  ];

  // Contact States
  const [contactForm, setContactForm] = useState({ name: "", email: "", query: "" });
  const [contactSuccess, setContactSuccess] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSuccess(true);
    setContactForm({ name: "", email: "", query: "" });
    setTimeout(() => setContactSuccess(false), 4500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-28 relative">
      
      {/* Background Glowing Ambient Orbs */}
      <div className="absolute top-10 left-1/4 w-[400px] h-[400px] bg-cyber-primary/10 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse-glow" />
      <div className="absolute top-1/2 right-1/4 w-[450px] h-[450px] bg-cyber-secondary/10 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse-glow" style={{ animationDelay: "3s" }} />

      {/* 1. Hero Section */}
      <section className="text-center space-y-8 pt-12 md:pt-20">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyber-secondary/20 bg-cyber-secondary/5 text-cyber-secondary text-xs font-semibold uppercase tracking-wider mb-2 animate-bounce"
        >
          <Sparkles className="w-3.5 h-3.5" /> Core Generative Curriculums 2026
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="text-4xl sm:text-6xl md:text-7xl font-display font-black tracking-tight leading-[1.1] text-white"
        >
          Learn AI & Development <br />
          <span className="text-gradient-purple-cyan">From Beginner to Advanced</span>
        </motion.h1>

        {/* Dynamic Typing Subheading */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="h-10 text-lg sm:text-2xl font-medium text-gray-300 flex items-center justify-center gap-1.5"
        >
          <span>Mastering </span>
          <span className="text-cyber-secondary border-r-2 border-cyber-secondary pr-1 animate-pulse font-mono font-bold">
            {displayedText}
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="max-w-2xl mx-auto text-sm sm:text-base text-gray-400 leading-relaxed"
        >
          Master AI, Programming, and Modern Technologies with Practical Learning. Build neural layers, scale microservice containers, and launch production SaaS platforms.
        </motion.p>

        {/* Action Triggers */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <Link
            href="/courses"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-sm font-bold text-white shadow-neon-purple hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            Explore Courses
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login?tab=register"
            className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            Start Learning
          </Link>
        </motion.div>
      </section>

      {/* 2. Platform Statistics Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 p-8 rounded-3xl glass-panel border border-white/5 relative overflow-hidden">
        <div className="text-center space-y-1.5">
          <div className="flex justify-center text-cyber-secondary">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-black text-white">45k+</h3>
          <p className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Active Students</p>
        </div>
        <div className="text-center space-y-1.5 border-l border-white/5">
          <div className="flex justify-center text-cyber-primary">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-black text-white">20+</h3>
          <p className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Specialized Courses</p>
        </div>
        <div className="text-center space-y-1.5 border-l border-white/5">
          <div className="flex justify-center text-yellow-400">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-black text-white">99%</h3>
          <p className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Graduation Rate</p>
        </div>
        <div className="text-center space-y-1.5 border-l border-white/5">
          <div className="flex justify-center text-emerald-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-black text-white">3.4M</h3>
          <p className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Lines Seeded</p>
        </div>
      </section>

      {/* 3. Interactive Roadmap Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyber-primary/20 bg-cyber-primary/5 text-cyber-primary text-[10px] font-bold uppercase tracking-wider">
            <Milestone className="w-3.5 h-3.5" /> Step-by-Step Pathway
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-black text-white">Interactive Curriculum Roadmap</h2>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-gray-400">
            Click on any tier of the timeline to inspect the covered skill checkpoints from raw syntax to vector production environments.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* List Tiers */}
          <div className="lg:col-span-5 space-y-4">
            {roadmapSteps.map((step, idx) => (
              <button
                key={idx}
                onClick={() => setActiveRoadmapStep(idx)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between ${
                  activeRoadmapStep === idx
                    ? "bg-gradient-to-r from-cyber-bg to-white/5 border-cyber-secondary shadow-neon-cyan"
                    : "bg-cyber-bg/40 border-white/5 hover:border-white/15"
                }`}
              >
                <div>
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${activeRoadmapStep === idx ? "text-cyber-secondary" : "text-gray-400"}`}>
                    {step.title}
                  </h4>
                  <p className="text-base font-bold text-white mt-1">{step.subtitle}</p>
                </div>
                <div className={`p-2 rounded-xl transition-colors ${activeRoadmapStep === idx ? "bg-cyber-secondary text-cyber-bg" : "bg-white/5 text-gray-400"}`}>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>

          {/* Details Card */}
          <div className="lg:col-span-7 glass-panel border border-white/10 rounded-3xl p-8 min-h-[320px] flex flex-col justify-between relative overflow-hidden">
            {/* Top decorative gradient blur */}
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr ${roadmapSteps[activeRoadmapStep].gradient} opacity-20 blur-xl`} />

            <div className="space-y-6">
              <div>
                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-white/5 text-cyber-secondary`}>
                  {roadmapSteps[activeRoadmapStep].subtitle}
                </span>
                <h3 className="text-2xl sm:text-3xl font-display font-black text-white mt-4">
                  {roadmapSteps[activeRoadmapStep].title.split(". ")[1]}
                </h3>
              </div>

              <p className="text-sm text-gray-300 leading-relaxed">
                {roadmapSteps[activeRoadmapStep].details}
              </p>

              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Skills Acquired:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {roadmapSteps[activeRoadmapStep].skills.map((skill, sIdx) => (
                    <div key={sIdx} className="flex items-center space-x-2 text-xs font-semibold text-gray-200">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyber-secondary animate-pulse" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5 mt-8 flex items-center justify-between">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Pathway Phase {activeRoadmapStep + 1} / 4</span>
              <Link
                href="/courses"
                className="text-xs font-bold text-cyber-secondary hover:text-white transition-colors flex items-center gap-1.5"
              >
                Find Associated Courses <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3.5. AI Era News & Frontier Skills Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyber-secondary/20 bg-cyber-secondary/5 text-cyber-secondary text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> AI Frontier Intelligence
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-black text-white">AI Era News & Frontier Skills</h2>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-gray-400">
            Real-time telemetry from leading global AI laboratories. Discover game-changing models like Google Omni/Astra and immediately acquire matching skills on our platform.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* AI Era News Terminal (Col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-1 px-3 bg-white/5 border border-white/5 rounded-xl inline-flex items-center gap-2 text-[10px] font-mono uppercase text-cyber-secondary font-black">
              <span className="w-2 h-2 rounded-full bg-cyber-secondary animate-ping" />
              Live News Feed
            </div>

            <div className="space-y-4">
              <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-cyber-bg to-white/5 hover:border-cyber-secondary/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-transparent to-cyber-secondary/15 rounded-bl-2xl pointer-events-none" />
                <div className="flex justify-between items-start gap-4 mb-3">
                  <span className="text-[9px] font-black uppercase text-cyber-secondary tracking-widest font-mono">Google DeepMind</span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase font-mono">May 2026</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyber-secondary transition-colors leading-snug">
                  Google Introduces Project Astra & Gemini 1.5 Pro
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed mt-2">
                  Google's latest Project Astra represents a native audio-visual real-time agent, powered by the incredible 2-million context window of Gemini 1.5 Pro, offering continuous multimodal reasoning.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-cyber-bg to-white/5 hover:border-cyber-primary/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-transparent to-cyber-primary/15 rounded-bl-2xl pointer-events-none" />
                <div className="flex justify-between items-start gap-4 mb-3">
                  <span className="text-[9px] font-black uppercase text-cyber-primary tracking-widest font-mono">OpenAI Labs</span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase font-mono">May 2026</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyber-primary transition-colors leading-snug">
                  GPT-4o "Omni" Model Goes Public
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed mt-2">
                  OpenAI's GPT-4o merges voice, vision, and text into a single cohesive model structure. It responds to voice feeds in just 232 milliseconds, matching human response latencies.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-cyber-bg to-white/5 hover:border-cyan-500/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-transparent to-cyan-500/15 rounded-bl-2xl pointer-events-none" />
                <div className="flex justify-between items-start gap-4 mb-3">
                  <span className="text-[9px] font-black uppercase text-cyan-400 tracking-widest font-mono">Google Omni</span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase font-mono">Frontier release</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors leading-snug">
                  Google Omni Introduces Multimodal Code Orchestration
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed mt-2">
                  DeepMind releases a custom developer build of Google Omni, showcasing advanced multi-agent coding pipelines that can design, debug, and ship production applications in minutes.
                </p>
              </div>
            </div>
          </div>

          {/* Frontier Skills Matrix (Col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-1 px-3 bg-white/5 border border-white/5 rounded-xl inline-flex items-center gap-2 text-[10px] font-mono uppercase text-cyber-primary font-black">
              <span className="w-2 h-2 rounded-full bg-cyber-primary animate-ping" />
              Syllabus Alignment
            </div>

            <div className="p-8 rounded-3xl border border-white/10 glass-panel space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-transparent to-cyber-primary/10 rounded-bl-3xl pointer-events-none" />
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white uppercase tracking-wider font-display">Target Skills Mastery</h3>
                <p className="text-[11px] text-gray-400 leading-normal">
                  Our curriculum updates weekly to equip you with the engineering chops required for these model shifts.
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-300 font-bold">
                    <span>Multimodal Context Operations (Gemini 1.5)</span>
                    <span className="text-cyber-secondary font-mono">94% Core Match</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-cyber-secondary h-1.5 rounded-full" style={{ width: "94%" }} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-300 font-bold">
                    <span>Voice Agent Logic & Latency Controls (GPT-4o)</span>
                    <span className="text-cyber-primary font-mono">88% Core Match</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-cyber-primary h-1.5 rounded-full" style={{ width: "88%" }} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-300 font-bold">
                    <span>Audio-Visual Prompts & Spatial Vision (Project Astra)</span>
                    <span className="text-cyan-400 font-mono">91% Core Match</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-cyan-400 h-1.5 rounded-full" style={{ width: "91%" }} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-300 font-bold">
                    <span>Multi-Agent Software Engineering (Google Omni)</span>
                    <span className="text-emerald-400 font-mono">96% Core Match</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: "96%" }} />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">
                <span>Updated Live</span>
                <span className="text-cyber-secondary">Nexus Curriculum Sync</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SaaS Cohorts Pricing Cards Section */}
      <section className="space-y-12 relative pt-8">
        <div className="absolute top-1/2 left-1/2 w-[350px] h-[350px] bg-cyber-primary/5 rounded-full blur-[100px] pointer-events-none -z-10 animate-pulse" />
        
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyber-secondary/20 bg-cyber-secondary/5 text-cyber-secondary text-[10px] font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5" /> Investment Pathways
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-black text-white">Futuristic Cohort Plans</h2>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-gray-400">
            Select the perfect syllabus tier that suits your learning scale. Switch plans or cancel at any moment with automated notifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          
          {/* Plan 1: Free */}
          <div className="p-8 rounded-3xl border border-white/5 bg-cyber-bg/40 glass-panel flex flex-col justify-between space-y-8 relative group hover:border-white/10 transition-colors">
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 font-mono">Starter Pack</span>
                <h3 className="text-xl font-bold text-white">Free Cohort</h3>
                <p className="text-xs text-gray-400 leading-relaxed">Perfect for beginners stepping into development and AI.</p>
              </div>

              <div className="flex items-baseline gap-1.5 border-b border-white/5 pb-6">
                <span className="text-4xl font-display font-black text-white">₹0</span>
                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">/ Lifetime</span>
              </div>

              <ul className="space-y-3.5 text-xs text-gray-300">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>Introduction to AI Modules</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>Interactive Pathway Roadmaps</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>Basic support ticket system</span>
                </li>
                <li className="flex items-center gap-2.5 text-gray-500">
                  <span className="w-4 h-0.5 bg-gray-500 shrink-0" />
                  <span>No code resource downloads</span>
                </li>
                <li className="flex items-center gap-2.5 text-gray-500">
                  <span className="w-4 h-0.5 bg-gray-500 shrink-0" />
                  <span>No advanced DL/Next.js courses</span>
                </li>
              </ul>
            </div>

            <Link
              href="/login?tab=register"
              className="w-full py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-center text-gray-200 transition-colors"
            >
              Get Started Free
            </Link>
          </div>

          {/* Plan 2: Premium (Most Popular) */}
          <div className="p-8 rounded-3xl border border-cyber-primary/30 bg-cyber-bg/50 glass-panel flex flex-col justify-between space-y-8 relative group hover:border-cyber-primary/60 transition-colors shadow-neon-purple">
            <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 bg-gradient-to-tr from-cyber-primary to-cyber-secondary text-white text-[9px] font-black uppercase tracking-wider rounded-full shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              Most Popular
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-cyber-primary font-mono">Full Access</span>
                <h3 className="text-xl font-bold text-white">Premium Plan</h3>
                <p className="text-xs text-gray-400 leading-relaxed">Build strong capability in professional deep learning and architectures.</p>
              </div>

              <div className="flex items-baseline gap-1.5 border-b border-white/5 pb-6">
                <span className="text-4xl font-display font-black text-white">₹2,999</span>
                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">/ Monthly</span>
              </div>

              <ul className="space-y-3.5 text-xs text-gray-200">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-primary" />
                  <span className="font-semibold">Advanced Deep Learning Masterclass</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-primary" />
                  <span>Auto-enroll in Neural Networks syllabus</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-primary" />
                  <span>Downloadable source codes & notebook datasets</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-primary" />
                  <span>Verified cryptographic certificates</span>
                </li>
                <li className="flex items-center gap-2.5 text-gray-500">
                  <span className="w-4 h-0.5 bg-gray-500 shrink-0" />
                  <span>No 1-on-1 private mentoring</span>
                </li>
              </ul>
            </div>

            <Link
              href="/dashboard?tab=billing"
              className="w-full py-3.5 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-center text-white shadow-neon-purple hover:scale-[1.02] transition-transform"
            >
              Subscribe Premium
            </Link>
          </div>

          {/* Plan 3: Pro */}
          <div className="p-8 rounded-3xl border border-cyber-secondary/10 bg-cyber-bg/40 glass-panel flex flex-col justify-between space-y-8 relative group hover:border-cyber-secondary/30 transition-colors shadow-neon-cyan">
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-cyber-secondary font-mono">Expert Cohort</span>
                <h3 className="text-xl font-bold text-white">Pro Masterclass</h3>
                <p className="text-xs text-gray-400 leading-relaxed">1-on-1 mentoring and direct pipelines for deploying professional apps.</p>
              </div>

              <div className="flex items-baseline gap-1.5 border-b border-white/5 pb-6">
                <span className="text-4xl font-display font-black text-white">₹5,999</span>
                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">/ Monthly</span>
              </div>

              <ul className="space-y-3.5 text-xs text-gray-200">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span className="font-semibold">Next.js Fullstack SaaS Development</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>1-on-1 live mentoring & doubts support reviews</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>Advanced cloud deployment setups</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>Unlimited premium PDF & notebook downloads</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyber-secondary" />
                  <span>Direct WhatsApp hotline access</span>
                </li>
              </ul>
            </div>

            <Link
              href="/dashboard?tab=billing"
              className="w-full py-3.5 bg-gradient-to-tr from-white/10 to-white/5 border border-white/10 rounded-xl text-xs font-bold text-center text-gray-200 hover:bg-white/15 transition-all"
            >
              Subscribe Pro
            </Link>
          </div>

        </div>
      </section>

      {/* 5. FAQ Accordion Section */}
      <section className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-display font-black text-white">Frequently Asked doubts</h2>
          <p className="text-xs sm:text-sm text-gray-400">
            Clear responses to common enrollment, roadmap, and learning inquiries.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="glass-panel rounded-2xl border border-white/5 overflow-hidden transition-all duration-300"
            >
              <button
                onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                className="w-full text-left px-6 py-5 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <span className="text-sm sm:text-base font-bold text-white leading-snug">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-cyber-secondary transition-transform duration-300 ${openFaqIdx === idx ? "rotate-180" : ""}`} />
              </button>
              
              <AnimatePresence initial={false}>
                {openFaqIdx === idx && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 text-xs sm:text-sm text-gray-300 border-t border-white/5 pt-4 leading-relaxed bg-cyber-bg/20">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Contact Section */}
      <section className="max-w-4xl mx-auto glass-panel border border-white/10 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        {/* Background ambient light */}
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyber-secondary/5 rounded-full blur-[80px]" />
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 space-y-6">
            <h2 className="text-3xl font-display font-black text-white">Get in Touch with Nexus AI</h2>
            <p className="text-xs text-gray-400 leading-relaxed">
              Have customized administrative requests, bulk corporate enrollments, or technical syllabus doubts? Let our core AI instructors assist.
            </p>
            <div className="space-y-3 pt-2">
              <a
                href="https://wa.me/919571528101?text=I%20want%20to%20enroll%20in%20Nexus%20AI%20learning%20platform"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500 hover:text-white rounded-xl transition-all duration-300 font-bold text-xs"
              >
                <MessageCircle className="w-4 h-4" /> Direct WhatsApp Line
              </a>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleContactSubmit} className="md:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Alex Mercer"
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-cyber-secondary transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="alex@nexus.com"
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-cyber-secondary transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Query Message</label>
              <textarea
                required
                rows={4}
                value={contactForm.query}
                onChange={(e) => setContactForm({ ...contactForm, query: e.target.value })}
                placeholder="Ask about courses, syllabus contents, or billing..."
                className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-cyber-secondary transition-colors resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white hover:scale-[1.02] active:scale-95 transition-all shadow-neon-purple flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit Inquiry
            </button>
            {contactSuccess && (
              <p className="text-xs text-cyber-secondary font-bold text-center animate-pulse">
                ✓ Query encrypted and transmitted to administration queue! We'll reply soon.
              </p>
            )}
          </form>
        </div>
      </section>

    </div>
  );
}
