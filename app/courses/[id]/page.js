"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Play, 
  CheckCircle, 
  Circle, 
  FileText, 
  Download, 
  MessageSquare, 
  Sparkles, 
  ChevronRight, 
  Award,
  BookOpen,
  ArrowLeft,
  Clock,
  Printer
} from "lucide-react";
import confetti from "canvas-confetti";

export default function CoursePlayerPage({ params }) {
  const { id } = params;
  const { user, token, refreshProfile } = useAuth();
  const router = useRouter();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);

  // Player state
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [activeTab, setActiveTab] = useState("notes"); // "notes", "resources", "doubts"
  
  // Comments/Doubts States
  const [newComment, setNewComment] = useState("");
  const [commentsList, setCommentsList] = useState([
    { name: "Sarah Connor", text: "Is the gradient descent calculation done in parallel during matrix weight scaling?", role: "student", date: "Yesterday" },
    { name: "Dr. Aurora Cyber", text: "Yes Sarah! Modern GPUs scale operations concurrently using PyTorch Tensor cells. Standard shape transformations apply.", role: "admin", date: "Yesterday" },
  ]);

  // Seeding Enrollments
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch course
        const cRes = await fetch(`/api/courses/${id}`);
        if (!cRes.ok) {
          throw new Error("Course not found");
        }
        const cData = await cRes.json();
        setCourse(cData.course);

        // If user logged in, fetch their enrollment for this course
        if (token) {
          const profileRes = await fetch("/api/auth/profile", {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          if (profileRes.ok) {
            const pData = await profileRes.json();
            const enrolled = pData.user.enrolledCourses?.includes(cData.course._id);

            if (enrolled) {
              // Fetch enrollment progress
              const coursesRes = await fetch("/api/courses"); // fetch all courses to trigger indexing or find enrollments
              // For simple database calls, we can fetch tickets or enroll directly.
              // Let's call our enrollment complete_lesson API with a dry mock or fetch progress.
              // Let's simulate fetching completed lessons or load from custom endpoint.
              // We'll create a lightweight enrollment query in our /api/enroll POST by doing a dry-run or fetch.
              // Instead of creating separate API controllers for every micro-action, we'll request a dry-run of enrollment data:
              const enrollDetailsRes = await fetch("/api/enroll", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ courseId: cData.course._id, action: "enroll" }), // guarantees enrollment existence
              });

              if (enrollDetailsRes.ok) {
                const edData = await enrollDetailsRes.json();
                setEnrollment(edData.enrollment);
              }
            }
          }
        }
      } catch (err) {
        console.error("Course Player load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id, token]);

  // Set default active lesson once course loads
  useEffect(() => {
    if (course && course.modules?.length > 0 && !selectedLesson) {
      const firstLesson = course.modules[0].lessons?.[0];
      if (firstLesson) {
        setSelectedLesson(firstLesson);
      }
    }
  }, [course]);

  const handleEnrollDirectly = async () => {
    if (!user) {
      router.push("/login?tab=login");
      return;
    }

    if (user.role !== "admin") {
      const isPaidCourse = Number(course?.price || 0) > 0;
      const hasPaidSubscription =
        user?.subscription?.status === "active" &&
        (user?.subscription?.plan === "Premium" || user?.subscription?.plan === "Pro");

      if (isPaidCourse && !hasPaidSubscription) {
        router.push("/dashboard?tab=subscription");
        return;
      }
    }

    setEnrolling(true);
    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId: course._id, action: "enroll" }),
      });
      const data = await res.json();
      if (res.ok) {
        setEnrollment(data.enrollment);
        await refreshProfile();
      } else if (res.status === 402 || data?.requiresSubscription) {
        router.push("/dashboard?tab=subscription");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEnrolling(false);
    }
  };

  const handleToggleLessonComplete = async (lessonTitle) => {
    if (!enrollment) return;

    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId: course._id,
          action: "complete_lesson",
          lessonTitle,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEnrollment(data.enrollment);
        await refreshProfile();

        // Confetti trigger if fully completed!
        if (data.certIssued) {
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
          });
        }
      }
    } catch (err) {
      console.error("Update completion progress error:", err);
    }
  };

  const handlePostComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      name: user ? user.name : "Anonymous Student",
      text: newComment,
      role: user ? user.role : "student",
      date: "Just now",
    };

    setCommentsList((prev) => [...prev, comment]);
    setNewComment("");
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-t-cyber-secondary border-white/5 animate-spin" />
        <p className="text-sm font-display text-cyber-secondary animate-pulse font-semibold tracking-wider">BOOTING INTERACTIVE VIDEO PLAYER...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-24 space-y-6">
        <h2 className="text-xl font-bold text-white">Course Not Found</h2>
        <Link href="/courses" className="text-sm text-cyber-secondary hover:underline">
          Return to Course Library
        </Link>
      </div>
    );
  }

  // Calculate Progress Percentages
  let totalLessons = 0;
  course.modules?.forEach((mod) => {
    totalLessons += mod.lessons?.length || 0;
  });

  const completedCount = enrollment?.completedLessons?.length || 0;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const isFullyCompleted = progressPercent === 100;

  // Render previews for unenrolled students
  if (user?.role !== "admin" && !enrollment) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-8 relative">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Library
        </Link>
        
        {/* Cover Block */}
        <div className="relative h-64 sm:h-96 w-full rounded-3xl overflow-hidden border border-white/10 shadow-glass bg-cyber-bg">
          <img
            src={course.thumbnail || "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800"}
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cyber-bg via-cyber-bg/40 to-transparent flex flex-col justify-end p-8">
            <span className="text-[10px] font-bold uppercase tracking-widest text-cyber-secondary font-mono">
              {course.category}
            </span>
            <h1 className="text-2xl sm:text-4xl font-display font-black text-white mt-2 leading-tight">
              {course.title}
            </h1>
          </div>
        </div>

        {/* Description Panel */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-8 space-y-6">
            <h3 className="text-xl font-bold text-white font-display">Course Overview</h3>
            <p className="text-sm text-gray-300 leading-relaxed">{course.description}</p>

            <h3 className="text-xl font-bold text-white font-display pt-4">Curriculum Syllabus</h3>
            <div className="space-y-3">
              {course.modules?.map((mod, mIdx) => (
                <div key={mIdx} className="p-4 rounded-xl border border-white/5 bg-white/5">
                  <h4 className="text-xs font-bold text-cyber-secondary uppercase tracking-wider">{mod.title}</h4>
                  <ul className="mt-2 space-y-2 text-xs text-gray-300 font-semibold">
                    {mod.lessons?.map((les, lIdx) => (
                      <li key={lIdx} className="flex items-center gap-2">
                        <Play className="w-3.5 h-3.5 text-cyber-primary" />
                        <span>{les.title} ({les.duration})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 p-6 rounded-3xl border border-white/10 glass-panel space-y-6">
            <div>
              <span className="text-2xl font-black text-white font-display">
                {course.price === 0 ? "FREE" : `$${course.price}`}
              </span>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">Instant lifetime access</p>
            </div>
            
            <div className="space-y-3 text-xs text-gray-400 font-semibold">
              <div className="flex items-center justify-between">
                <span>Duration</span>
                <span className="text-white">{course.duration}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Instructor</span>
                <span className="text-white">{course.instructor}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Difficulty</span>
                <span className="text-white capitalize">{course.difficulty}</span>
              </div>
            </div>

            <button
              onClick={handleEnrollDirectly}
              disabled={enrolling}
              className="w-full py-3.5 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white hover:scale-[1.02] active:scale-95 transition-all shadow-neon-purple uppercase tracking-widest flex items-center justify-center"
            >
              {enrolling ? (
                <div className="w-4 h-4 rounded-full border-2 border-t-white border-white/10 animate-spin" />
              ) : (
                Number(course?.price || 0) > 0 &&
                !(user?.subscription?.status === "active" &&
                  (user?.subscription?.plan === "Premium" || user?.subscription?.plan === "Pro"))
                  ? "Upgrade to Enroll"
                  : "Register & Enroll Now"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RENDER INTERACTIVE PLAYER (FOR LOGGED IN & ENROLLED STUDENTS)
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 relative">
      
      {/* Top Banner Navigation */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className="text-xs font-mono font-semibold text-cyber-secondary px-3 py-1 bg-white/5 border border-white/5 rounded-full">
          ⚡ Enrolled Student Profile
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Video Panel, Tabs */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* 1. Large Video Screen Container */}
          <div className="relative aspect-video w-full rounded-3xl overflow-hidden border border-white/10 bg-cyber-bg shadow-glass">
            {selectedLesson ? (
              <video
                src={selectedLesson.videoUrl || "https://www.w3schools.com/html/mov_bbb.mp4"}
                controls
                className="w-full h-full object-cover"
                poster={course.thumbnail}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-gray-500 text-sm">Select a lesson to begin learning.</p>
              </div>
            )}
          </div>

          {/* Current Lesson Header */}
          {selectedLesson && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
              <div>
                <span className="text-[10px] font-bold text-cyber-secondary uppercase tracking-widest font-mono">
                  Currently Watching
                </span>
                <h2 className="text-lg font-bold text-white mt-0.5">{selectedLesson.title}</h2>
              </div>
              
              {/* Mark Complete Checkbox */}
              {enrollment && (
                <button
                  onClick={() => handleToggleLessonComplete(selectedLesson.title)}
                  className={`px-5 py-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-2 border ${
                    enrollment.completedLessons?.includes(selectedLesson.title)
                      ? "bg-green-500/10 border-green-500/30 text-green-400"
                      : "bg-cyber-primary text-white border-cyber-primary shadow-neon-purple hover:scale-102"
                  }`}
                >
                  {enrollment.completedLessons?.includes(selectedLesson.title) ? (
                    <>
                      <CheckCircle className="w-4 h-4" /> Lesson Completed!
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4" /> Complete Lesson
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* 2. Interactive Video Tabs Selection */}
          <div className="border-b border-white/5 flex gap-6 text-sm font-bold uppercase tracking-wider text-gray-400">
            <button
              onClick={() => setActiveTab("notes")}
              className={`pb-3.5 border-b-2 transition-all ${
                activeTab === "notes" ? "border-cyber-primary text-white" : "border-transparent hover:text-white"
              }`}
            >
              Lesson Notes
            </button>
            <button
              onClick={() => setActiveTab("resources")}
              className={`pb-3.5 border-b-2 transition-all ${
                activeTab === "resources" ? "border-cyber-primary text-white" : "border-transparent hover:text-white"
              }`}
            >
              Resources
            </button>
            <button
              onClick={() => setActiveTab("doubts")}
              className={`pb-3.5 border-b-2 transition-all ${
                activeTab === "doubts" ? "border-cyber-primary text-white" : "border-transparent hover:text-white"
              }`}
            >
              Doubt Q&A Comments
            </button>
          </div>

          {/* Tab Content Display */}
          <div className="min-h-[220px] p-6 rounded-2xl bg-white/5 border border-white/5 leading-relaxed text-sm text-gray-300">
            
            {/* Notes Tab */}
            {activeTab === "notes" && (
              <div className="space-y-4">
                {selectedLesson && selectedLesson.notes ? (
                  <div className="prose prose-invert max-w-none text-xs sm:text-sm whitespace-pre-line text-gray-300">
                    {selectedLesson.notes}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs font-semibold">No specialized notes available for this lesson.</p>
                )}
              </div>
            )}

            {/* Resources Tab */}
            {activeTab === "resources" && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Downloadable Attachments:</h4>
                {course.resources?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {course.resources.map((res, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-white/5 bg-cyber-bg/50 flex items-center justify-between group"
                      >
                        <div className="flex items-center space-x-2.5">
                          <FileText className="w-4 h-4 text-cyber-secondary" />
                          <span className="text-xs font-bold text-gray-200 truncate">{res.name}</span>
                        </div>
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            alert("Synchronizing file cache download bundle...");
                          }}
                          className="p-2 rounded-lg bg-white/5 text-gray-400 group-hover:text-cyber-secondary transition-colors"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs">No attachment assets added to this course.</p>
                )}
              </div>
            )}

            {/* Doubts Comments Tab */}
            {activeTab === "doubts" && (
              <div className="space-y-6">
                
                {/* Submit New Doubt */}
                <form onSubmit={handlePostComment} className="flex gap-2.5">
                  <input
                    type="text"
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Ask a technical doubt regarding this lesson concept..."
                    className="flex-1 bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-cyber-primary"
                  />
                  <button
                    type="submit"
                    className="px-5 py-3 bg-cyber-primary rounded-xl text-xs font-bold text-white hover:scale-102 transition-transform"
                  >
                    Post Question
                  </button>
                </form>

                {/* List Comments */}
                <div className="space-y-4">
                  {commentsList.map((comm, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-cyber-bg/40 border border-white/5 space-y-1.5 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-white">{comm.name}</span>
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                            comm.role === "admin" ? "bg-cyber-secondary/10 text-cyber-secondary border border-cyber-secondary/20" : "bg-white/5 text-gray-400"
                          }`}>
                            {comm.role}
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-500 font-semibold">{comm.date}</span>
                      </div>
                      <p className="text-xs text-gray-300">{comm.text}</p>
                    </div>
                  ))}
                </div>

              </div>
            )}

          </div>

          {/* Certificate Drawer - Unlocks at 100% completed! */}
          {isFullyCompleted && (
            <div className="p-8 rounded-3xl border border-yellow-500/20 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 space-y-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-yellow-400/10 border border-yellow-400/20 rounded-2xl text-yellow-400 shrink-0">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white font-display">Syllabus Completion Successful! 🏆</h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    You have marked 100% of video materials completed. A unique cryptography key has been generated and sealed onto your blockchain certificate profile.
                  </p>
                </div>
              </div>

              {/* Dynamic visual Certificate Grid */}
              <div className="border border-white/10 rounded-2xl p-6 bg-cyber-bg flex flex-col justify-between items-center text-center relative overflow-hidden print:bg-white print:text-black min-h-[300px]">
                {/* Watermark brand */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
                  <Award className="w-64 h-64 text-white" />
                </div>

                <div className="space-y-4">
                  <h5 className="font-display text-xs font-black tracking-widest text-cyber-secondary uppercase">NEXUS ACADEMY OF ARTIFICIAL INTELLIGENCE</h5>
                  <h2 className="text-xl sm:text-2xl font-serif text-white font-semibold">Certificate of Completion</h2>
                  <p className="text-xs text-gray-400 italic">This cryptographic honor certifies that</p>
                  <h3 className="text-lg sm:text-xl font-bold text-white underline decoration-cyber-primary decoration-2 underline-offset-8">
                    {user?.name || "Student Graduate"}
                  </h3>
                  <p className="text-xs text-gray-400">has successfully finished and achieved academic mastery in the cohort program</p>
                  <h4 className="text-sm font-bold text-white">{course.title}</h4>
                </div>

                <div className="mt-8 border-t border-white/5 pt-6 w-full grid grid-cols-2 gap-4 text-[10px] text-gray-500 font-semibold">
                  <div>
                    <p className="uppercase text-gray-400">Issue Registry Date</p>
                    <p className="text-gray-300 font-mono mt-0.5">{new Date().toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="uppercase text-gray-400">Cryptographic SHA-256 Key</p>
                    <p className="text-gray-300 font-mono mt-0.5 select-all">
                      {user?.certificates?.find(c => c.courseId === course._id)?.hash || "CERT-AI-NEXUS-MOCK"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handlePrintCertificate}
                  className="px-5 py-3.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-bold text-gray-200 flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Print Certificate
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Course Progress & Lesson Navigation Tree */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Course completion percentage grid */}
          <div className="p-6 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-between">
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display">Course Progress</h4>
              <p className="text-[10px] text-gray-400 font-semibold">{completedCount} of {totalLessons} lessons marked done</p>
            </div>
            
            {/* Round Percentage tracker */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="absolute w-full h-full transform -rotate-90">
                <circle cx="28" cy="28" r="24" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                <circle cx="28" cy="28" r="24" fill="transparent" stroke="#7c3aed" strokeWidth="4"
                        strokeDasharray={2 * Math.PI * 24}
                        strokeDashoffset={2 * Math.PI * 24 * (1 - progressPercent / 100)} />
              </svg>
              <span className="text-xs font-bold text-white font-mono">{progressPercent}%</span>
            </div>
          </div>

          {/* Syllabus Tree */}
          <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
            <div className="p-5 border-b border-white/5 bg-white/5">
              <h4 className="text-xs font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-cyber-primary" /> Course Syllabus Modules
              </h4>
            </div>

            <div className="divide-y divide-white/5 max-h-[460px] overflow-y-auto">
              {course.modules?.map((mod, mIdx) => (
                <div key={mIdx} className="p-4 space-y-3">
                  <h5 className="text-[10px] font-black text-cyber-secondary uppercase tracking-widest font-mono">
                    {mod.title}
                  </h5>
                  
                  <div className="space-y-2">
                    {mod.lessons?.map((les, lIdx) => {
                      const isSelected = selectedLesson?.title === les.title;
                      const isDone = enrollment?.completedLessons?.includes(les.title) || false;

                      return (
                        <button
                          key={lIdx}
                          onClick={() => setSelectedLesson(les)}
                          className={`w-full text-left p-3 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold transition-all ${
                            isSelected
                              ? "bg-cyber-primary/20 border border-cyber-primary/30 text-white"
                              : "hover:bg-white/5 text-gray-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isDone ? (
                              <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                            ) : (
                              <Play className="w-4 h-4 text-cyber-primary shrink-0" />
                            )}
                            <span className="truncate leading-normal">{les.title}</span>
                          </div>
                          
                          <span className="text-[10px] text-gray-500 font-mono shrink-0 font-medium">{les.duration}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
