"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Search, Sparkles, SlidersHorizontal, BookOpen, Clock, User as UserIcon, Badge } from "lucide-react";

export default function CoursesPage() {
  const { user, token, refreshProfile } = useAuth();
  const router = useRouter();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [enrollingId, setEnrollingId] = useState(null);
  const [enrollMsg, setEnrollMsg] = useState("");

  const categories = [
    "All",
    "Artificial Intelligence",
    "Deep Learning",
    "Web Development",
    "Prompt Engineering",
  ];

  useEffect(() => {
    async function fetchCourses() {
      try {
        const response = await fetch("/api/courses");
        if (response.ok) {
          const data = await response.json();
          setCourses(data.courses || []);
        }
      } catch (err) {
        console.error("Fetch courses error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  const handleEnroll = async (courseId) => {
    if (!user) {
      router.push("/login?tab=login");
      return;
    }

    const targetCourse = courses.find((c) => c._id === courseId);
    const isPaidCourse = Number(targetCourse?.price || 0) > 0;
    const hasPaidSubscription =
      user?.subscription?.status === "active" &&
      (user?.subscription?.plan === "Premium" || user?.subscription?.plan === "Pro");

    if (isPaidCourse && !hasPaidSubscription) {
      setEnrollMsg("This is a paid course. Upgrade to Premium or Pro to continue.");
      router.push("/dashboard?tab=subscription");
      return;
    }

    setEnrollingId(courseId);
    setEnrollMsg("");

    try {
      const response = await fetch("/api/enroll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId, action: "enroll" }),
      });

      const data = await response.json();
      if (response.ok) {
        await refreshProfile();
        // Redirect to player page
        router.push(`/courses/${courseId}`);
      } else {
        if (response.status === 402 || data?.requiresSubscription) {
          setEnrollMsg(data.message || "Please activate a paid subscription to enroll.");
          router.push("/dashboard?tab=subscription");
          return;
        }
        setEnrollMsg(data.message || "Failed to enroll");
      }
    } catch (err) {
      console.error("Enrollment error:", err);
      setEnrollMsg("Network connection error");
    } finally {
      setEnrollingId(null);
    }
  };

  // Filter & Search Logic
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = 
      selectedCategory === "All" || 
      course.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 relative">
      
      {/* Header Info */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl sm:text-5xl font-display font-black text-white">
          Explore Our <span className="text-gradient-purple-cyan">AI Core Syllabus</span>
        </h1>
        <p className="max-w-xl mx-auto text-xs sm:text-sm text-gray-400">
          Discover specialized modules in Artificial Intelligence, Deep Neural Networks, Next.js Fullstack Frameworks, and Prompt Optimizations.
        </p>
      </div>

      {/* Control Console (Search & Filters) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        
        {/* Search */}
        <div className="md:col-span-4 relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, instructors, concepts..."
            className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary transition-colors"
          />
        </div>

        {/* Categories Chips */}
        <div className="md:col-span-8 flex flex-wrap gap-2 justify-start md:justify-end">
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                selectedCategory === cat
                  ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan"
                  : "bg-white/5 border border-white/5 text-gray-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Enroll status alert */}
      {enrollMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold max-w-md mx-auto text-center animate-pulse">
          ✕ {enrollMsg}
        </div>
      )}

      {/* Grid Catalog */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="glass-panel border-white/5 h-[380px] rounded-3xl animate-pulse flex flex-col justify-between p-6">
              <div className="bg-white/5 h-44 rounded-2xl w-full" />
              <div className="space-y-3 mt-4">
                <div className="bg-white/5 h-4 rounded w-1/3" />
                <div className="bg-white/5 h-6 rounded w-3/4" />
              </div>
              <div className="bg-white/5 h-10 rounded-xl w-full mt-6" />
            </div>
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <BookOpen className="w-12 h-12 text-gray-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No courses match your query</h3>
          <p className="text-xs text-gray-500">Try refining your keyword search or category filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {filteredCourses.map((course) => {
            const isEnrolled = user?.enrolledCourses?.includes(course._id) || false;
            const isPaidCourse = Number(course.price || 0) > 0;
            const hasPaidSubscription =
              user?.subscription?.status === "active" &&
              (user?.subscription?.plan === "Premium" || user?.subscription?.plan === "Pro");
            const requiresUpgrade = user && isPaidCourse && !hasPaidSubscription;

            return (
              <div
                key={course._id}
                className="glass-panel glass-panel-hover rounded-3xl overflow-hidden flex flex-col justify-between group relative"
              >
                {/* Thumbnail Frame */}
                <div className="relative h-44 w-full overflow-hidden bg-cyber-bg">
                  <img
                    src={course.thumbnail || "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800"}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Difficulty Badge */}
                  <span className={`absolute top-4 left-4 text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border backdrop-blur-md ${
                    course.difficulty === "beginner" && "bg-blue-500/10 border-blue-500/30 text-blue-400"
                  } ${
                    course.difficulty === "intermediate" && "bg-yellow-500/10 border-yellow-500/30 text-yellow-400"
                  } ${
                    course.difficulty === "advanced" && "bg-red-500/10 border-red-500/30 text-red-400"
                  }`}>
                    {course.difficulty}
                  </span>
                  
                  {/* Price Tag */}
                  <span className="absolute top-4 right-4 text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-cyber-bg/80 border border-white/5 rounded-full text-white backdrop-blur-md">
                    {course.price === 0 ? "FREE" : `₹${course.price.toLocaleString()}`}
                  </span>
                </div>

                {/* Info */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyber-secondary font-mono">
                      {course.category}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyber-secondary transition-colors line-clamp-1 leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 text-[11px] text-gray-400">
                    <div className="flex items-center space-x-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-cyber-primary" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 font-medium">
                      <UserIcon className="w-3.5 h-3.5 text-cyber-secondary" />
                      <span className="truncate">{course.instructor}</span>
                    </div>
                  </div>
                </div>

                {/* Enrollment Button */}
                <div className="p-6 pt-0 border-t border-white/5 mt-auto">
                  {user && user.role === "admin" ? (
                    <Link
                      href={`/courses/${course._id}`}
                      className="w-full inline-flex items-center justify-center py-3 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-white transition-all"
                    >
                      Inspect Course Structure
                    </Link>
                  ) : user && isEnrolled ? (
                    <Link
                      href={`/courses/${course._id}`}
                      className="w-full inline-flex items-center justify-center py-3 bg-cyber-bg border border-cyber-primary text-cyber-primary hover:bg-cyber-primary hover:text-white rounded-xl text-xs font-black transition-all text-center uppercase tracking-widest shadow-neon-purple"
                    >
                      Start Studying
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleEnroll(course._id)}
                      disabled={enrollingId === course._id}
                      className="w-full py-3 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white hover:scale-[1.02] active:scale-95 transition-all shadow-neon-purple flex items-center justify-center gap-1.5 uppercase tracking-wider"
                    >
                      {enrollingId === course._id ? (
                        <div className="w-4 h-4 rounded-full border-2 border-t-white border-white/10 animate-spin" />
                      ) : requiresUpgrade ? (
                        "Upgrade to Enroll"
                      ) : (
                        "Enroll & Learn"
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
