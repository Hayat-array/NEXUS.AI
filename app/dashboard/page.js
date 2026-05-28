"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  GraduationCap, 
  Award, 
  MessageSquare, 
  ChevronRight, 
  PlusCircle, 
  Send,
  User as UserIcon,
  ShieldCheck,
  Edit2,
  FileText,
  Save,
  X,
  CreditCard,
  QrCode,
  Bell,
  Download,
  Lock,
  CheckCircle,
  AlertTriangle,
  History,
  Info,
  Calendar,
  LockKeyhole,
  Sparkles,
  BookOpen,
  Users,
  DollarSign,
  Plus,
  Trash
} from "lucide-react";
import Toast from "@/components/Toast";
import ProfileImagePicker from "@/components/ProfileImagePicker";

function TeacherDashboardView({
  user,
  token,
  courses,
  setCourses,
  tickets,
  setTickets,
  notifications,
  setNotifications,
  profileForm,
  setProfileForm,
  isEditingProfile,
  setIsEditingProfile,
  handleUpdateProfile,
  profileSuccessMsg,
  savingProfile,
  showToast,
  refreshProfile,
  setUser,
  attendance,
  setAttendance,
  marks,
  setMarks,
  teacherStudents,
  setTeacherStudents
}) {
  const [activeTab, setActiveTab] = useState("courses");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [chatMessage, setChatMessage] = useState("");
  const [submittingChat, setSubmittingChat] = useState(false);

  // Publish course state
  const [publishing, setPublishing] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    category: "Artificial Intelligence",
    difficulty: "intermediate",
    duration: "12 hours",
    price: 2999,
    thumbnail: "",
    videoUrl: ""
  });

  const [modules, setModules] = useState([
    {
      title: "Module 1: Getting Started",
      lessons: [
        { title: "Introduction & Sandbox Setup", duration: "15 min", videoUrl: "", notes: "Welcome to the course!" }
      ]
    }
  ]);

  const [tempModuleName, setTempModuleName] = useState("");
  const [tempLessonName, setTempLessonName] = useState("");
  const [tempLessonDuration, setTempLessonDuration] = useState("15 min");

  const handleAddModule = () => {
    if (!tempModuleName.trim()) return;
    setModules([...modules, { title: tempModuleName, lessons: [] }]);
    setTempModuleName("");
    showToast("Module created! You can now add lessons below.", "success");
  };

  const handleAddLesson = (moduleIdx) => {
    if (!tempLessonName.trim()) return;
    const updated = [...modules];
    updated[moduleIdx].lessons.push({
      title: tempLessonName,
      duration: tempLessonDuration,
      videoUrl: "",
      notes: "Interactive syllabus notes for this lesson."
    });
    setModules(updated);
    setTempLessonName("");
    showToast("Lesson added successfully!", "success");
  };

  const handleRemoveLesson = (moduleIdx, lessonIdx) => {
    const updated = [...modules];
    updated[moduleIdx].lessons.splice(lessonIdx, 1);
    setModules(updated);
    showToast("Lesson removed.", "info");
  };

  const handleRemoveModule = (moduleIdx) => {
    const updated = [...modules];
    updated.splice(moduleIdx, 1);
    setModules(updated);
    showToast("Module removed.", "info");
  };

  const handlePublishCourse = async (e) => {
    e.preventDefault();
    if (!courseForm.title.trim() || !courseForm.description.trim()) {
      showToast("Title and Description are required", "warning");
      return;
    }

    setPublishing(true);
    try {
      const payload = {
        ...courseForm,
        instructor: user.name,
        price: Number(courseForm.price) || 0,
        modules
      };

      const res = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        showToast("✓ Course published successfully!", "success");
        setCourses(prev => [data.course, ...prev]);
        
        // Reset states
        setCourseForm({
          title: "",
          description: "",
          category: "Artificial Intelligence",
          difficulty: "intermediate",
          duration: "12 hours",
          price: 2999,
          thumbnail: "",
          videoUrl: ""
        });
        setModules([
          {
            title: "Module 1: Getting Started",
            lessons: [
              { title: "Introduction & Sandbox Setup", duration: "15 min", videoUrl: "", notes: "Welcome to the course!" }
            ]
          }
        ]);
        setActiveTab("courses");
      } else {
        showToast(data.message || "Failed to publish course", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Server connection error", "error");
    } finally {
      setPublishing(false);
    }
  };

  const handleReplyChat = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedTicket) return;
    setSubmittingChat(true);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "reply",
          ticketId: selectedTicket._id,
          message: chatMessage,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSelectedTicket(data.ticket);
        setTickets((prev) => 
          prev.map((t) => (t._id === data.ticket._id ? data.ticket : t))
        );
        setChatMessage("");
        showToast("Reply posted successfully!", "success");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingChat(false);
    }
  };

  const handleResolveTicket = async (ticketId) => {
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "resolve",
          ticketId,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSelectedTicket(data.ticket);
        setTickets((prev) => 
          prev.map((t) => (t._id === data.ticket._id ? data.ticket : t))
        );
        showToast("Ticket marked resolved!", "success");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const myCourses = courses.filter((c) => c.instructor === user.name);
  const totalStudents = myCourses.length * 15 + 8; // Sandbox student metrics
  const unreadNotifications = notifications.filter((n) => !n.read);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative">
      {/* Glowing Ambient Light Orbs */}
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[80px] -z-10 animate-pulse" />
      <div className="absolute bottom-10 left-10 w-[250px] h-[250px] bg-blue-500/5 rounded-full blur-[80px] -z-10" />

      {/* Profile Header */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 p-8 rounded-3xl border border-white/5 glass-panel relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <img
            src={profileForm.profileImage || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200"}
            alt={user?.name}
            className="w-20 h-20 rounded-full border-2 border-cyber-secondary shadow-neon-cyan shrink-0 object-cover"
          />
          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-gradient-to-r from-cyber-secondary/20 to-blue-500/20 border border-cyber-secondary/30 text-cyber-secondary font-mono">
                Nexus Teacher Faculty
              </span>
              <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-gray-400 font-mono">
                Revenue Split Active (90% / 10%)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-white">{user?.name}</h1>
            <p className="text-xs text-gray-400 max-w-xl italic">"{profileForm.bio || "Nexus platform distinguished instructor."}"</p>
          </div>
        </div>

        <button
          onClick={() => setIsEditingProfile(!isEditingProfile)}
          className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-gray-200 flex items-center gap-1.5 shrink-0"
        >
          {isEditingProfile ? (
            <>
              <X className="w-3.5 h-3.5 text-red-400" /> Close Editor
            </>
          ) : (
            <>
              <Edit2 className="w-3.5 h-3.5 text-cyber-secondary" /> Profile Customizer
            </>
          )}
        </button>
      </div>

      {/* Collapsible Profile Customizer */}
      <AnimatePresence>
        {isEditingProfile && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleUpdateProfile} 
            className="p-6 rounded-3xl border border-cyber-secondary/20 bg-cyber-secondary/5 space-y-6 overflow-hidden"
          >
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-cyber-secondary" /> Customizer Settings Panel
              </h3>
              {profileSuccessMsg && (
                <span className="text-xs font-bold text-cyber-secondary animate-pulse">{profileSuccessMsg}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Faculty Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary transition-colors"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">DP Avatar Image URL</label>
                <input
                  type="text"
                  value={profileForm.profileImage}
                  onChange={(e) => setProfileForm({ ...profileForm, profileImage: e.target.value })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Faculty Bio & Credentials</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 bg-cyber-secondary text-cyber-bg rounded-xl text-xs font-black shadow-neon-cyan hover:scale-102 transition-transform flex items-center justify-center gap-1.5"
            >
              {savingProfile ? (
                <div className="w-4 h-4 rounded-full border-2 border-t-cyber-bg border-cyber-bg/10 animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Profile Details
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Faculty Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-tr from-cyan-950/20 to-transparent shadow-lg space-y-2">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Total Course Revenue</span>
          <h2 className="text-3xl font-black text-cyan-400 tracking-tight">₹{(user.earnings?.total || 0).toLocaleString()}</h2>
          <p className="text-[10px] text-gray-500 font-medium">Cumulative gross value</p>
        </div>
        <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-tr from-emerald-950/20 to-transparent shadow-lg space-y-2">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Your Earnings (90%)</span>
          <h2 className="text-3xl font-black text-emerald-400 tracking-tight">₹{(user.earnings?.teacherShare || 0).toLocaleString()}</h2>
          <p className="text-[10px] text-emerald-500 font-bold">Disbursable faculty share</p>
        </div>
        <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-tr from-rose-950/20 to-transparent shadow-lg space-y-2">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Platform Commission (10%)</span>
          <h2 className="text-3xl font-black text-rose-400 tracking-tight">₹{(user.earnings?.ownerShare || 0).toLocaleString()}</h2>
          <p className="text-[10px] text-rose-500 font-medium">Platform overhead / owner share</p>
        </div>
        <div className="p-6 rounded-2xl border border-white/5 bg-gradient-to-tr from-purple-950/20 to-transparent shadow-lg space-y-2">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Enrolled Students</span>
          <h2 className="text-3xl font-black text-purple-400 tracking-tight">{totalStudents}</h2>
          <p className="text-[10px] text-gray-500 font-medium">Active classroom cohort</p>
        </div>
      </div>

      {/* Navigation Tab Selector */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white/5 border border-white/5 rounded-2xl w-full overflow-x-auto">
        <button
          onClick={() => setActiveTab("courses")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "courses" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <BookOpen className="w-4 h-4" /> My Classrooms ({myCourses.length})
        </button>
        <button
          onClick={() => setActiveTab("publish")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "publish" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <PlusCircle className="w-4 h-4" /> Publish New Course
        </button>
        <button
          onClick={() => setActiveTab("doubts")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "doubts" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Student Doubts Resolver ({tickets.length})
        </button>
        <button
          onClick={() => setActiveTab("alerts")}
          className={`relative ml-auto px-4 py-2.5 text-xs font-bold uppercase rounded-xl transition-colors flex items-center gap-1.5 ${
            activeTab === "alerts" ? "bg-cyber-primary text-white shadow-neon-purple font-black" : "text-gray-400 hover:text-white"
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Announcements</span>
          {unreadNotifications.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 border border-cyber-bg text-[9px] text-white flex items-center justify-center font-bold animate-bounce">
              {unreadNotifications.length}
            </span>
          )}
        </button>
      </div>

      {/* Main Tab Switchboard */}
      <div className="min-h-[400px]">
        {/* TAB 1: MY CLASSROOMS */}
        {activeTab === "courses" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyber-secondary" /> Managed Course Catalog
              </h2>
              <button
                onClick={() => setActiveTab("publish")}
                className="text-xs font-bold text-cyber-secondary hover:underline flex items-center gap-0.5"
              >
                Create New <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {myCourses.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-white/5 bg-white/5 space-y-4">
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                  You have not published any courses on the platform yet. Set up a course and go live!
                </p>
                <button
                  onClick={() => setActiveTab("publish")}
                  className="inline-flex py-3 px-6 bg-cyber-secondary text-cyber-bg rounded-xl text-xs font-black shadow-neon-cyan uppercase tracking-wider"
                >
                  Publish First Classroom
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myCourses.map((course) => (
                  <div key={course._id} className="p-5 rounded-2xl border border-white/5 glass-panel flex flex-col justify-between space-y-4 group">
                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase text-cyber-secondary tracking-widest font-mono">
                        {course.category}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-cyber-secondary transition-colors line-clamp-1">
                        {course.title}
                      </h4>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[10px] text-cyan-400 font-black font-mono">₹{course.price}</span>
                      <Link
                        href={`/courses/${course._id}`}
                        className="text-xs font-bold text-gray-300 hover:text-white transition-colors flex items-center gap-1"
                      >
                        Enter Course <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 2: PUBLISH NEW COURSE */}
        {activeTab === "publish" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
            <form onSubmit={handlePublishCourse} className="p-6 sm:p-8 rounded-3xl border border-white/10 glass-panel space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                  <PlusCircle className="w-5 h-5 text-cyber-secondary" /> Publish Course Form
                </h3>
                <p className="text-[10px] text-gray-400 mt-1">Submit high-definition coding cohorts directly to our dynamic MongoDB cache.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Course Title</label>
                  <input
                    type="text"
                    required
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                    placeholder="Mastering Next.js Advanced Architecture"
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyber-secondary"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Category</label>
                  <select
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary"
                  >
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Deep Learning">Deep Learning</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Frontier Technology">Frontier Technology</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Difficulty</label>
                  <select
                    value={courseForm.difficulty}
                    onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Duration</label>
                  <input
                    type="text"
                    required
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    placeholder="12 hours"
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={courseForm.price}
                    onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Brief Description</label>
                <textarea
                  rows={3}
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  placeholder="Elaborate on syllabus pathways..."
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyber-secondary resize-none"
                />
              </div>

              {/* Dynamic Modules Builder */}
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                <span className="text-[10px] font-bold text-cyber-secondary uppercase tracking-wider block">Dynamic Course Modules & Lessons</span>
                
                {/* Modules list */}
                <div className="space-y-4">
                  {modules.map((mod, modIdx) => (
                    <div key={modIdx} className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-black text-white font-mono">{mod.title}</h4>
                        <button
                          type="button"
                          onClick={() => handleRemoveModule(modIdx)}
                          className="p-1 hover:text-red-400 text-gray-500 transition-colors"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Lessons in module */}
                      <div className="space-y-1.5 pl-3 border-l-2 border-white/10">
                        {mod.lessons.map((les, lesIdx) => (
                          <div key={lesIdx} className="flex justify-between items-center text-[11px] text-gray-300">
                            <span>• {les.title} ({les.duration})</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveLesson(modIdx, lesIdx)}
                              className="text-[9px] text-gray-500 hover:text-red-400"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add Lesson form */}
                      <div className="flex gap-2 pt-2 border-t border-white/5 items-center">
                        <input
                          type="text"
                          value={tempLessonName}
                          onChange={(e) => setTempLessonName(e.target.value)}
                          placeholder="New Lesson Title..."
                          className="flex-1 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-[10px] text-white placeholder-gray-600 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={tempLessonDuration}
                          onChange={(e) => setTempLessonDuration(e.target.value)}
                          placeholder="15 min"
                          className="w-20 bg-white/5 border border-white/5 rounded-lg px-2 py-1.5 text-[10px] text-white text-center focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddLesson(modIdx)}
                          className="px-3 py-1.5 bg-cyber-secondary text-cyber-bg font-black rounded-lg text-[9px] uppercase tracking-wider"
                        >
                          Add Lesson
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Module controller */}
                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <input
                    type="text"
                    value={tempModuleName}
                    onChange={(e) => setTempModuleName(e.target.value)}
                    placeholder="New Module Title (e.g. Module 2: State management)"
                    className="flex-1 bg-white/5 border border-white/5 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary"
                  />
                  <button
                    type="button"
                    onClick={handleAddModule}
                    className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-bold rounded-lg text-xs uppercase tracking-wider border border-white/5"
                  >
                    Add Module
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={publishing}
                className="w-full py-4 bg-cyber-secondary text-cyber-bg font-black rounded-xl text-xs uppercase tracking-widest shadow-neon-cyan hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {publishing ? (
                  <div className="w-5 h-5 rounded-full border-2 border-t-cyber-bg border-cyber-bg/10 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Go Live: Publish Coding Course
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}

        {/* TAB 3: DOUBTS RESOLVER */}
        {activeTab === "doubts" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Tickets Grid list */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-cyber-secondary" /> Active Doubt Tickets
                </h3>
              </div>

              {tickets.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-white/5 bg-white/5 text-xs text-gray-500 font-bold">
                  Zero active doubts logged by students currently!
                </div>
              ) : (
                <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                  {tickets.map((ticket) => (
                    <button
                      key={ticket._id}
                      onClick={() => setSelectedTicket(ticket)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                        selectedTicket?._id === ticket._id
                          ? "bg-cyber-secondary/5 border-cyber-secondary/30 shadow-md"
                          : "bg-white/5 border-white/5 hover:border-white/10"
                      }`}
                    >
                      <div className="space-y-1 w-full">
                        <div className="flex items-center justify-between text-[8px] font-mono tracking-wider">
                          <span className="text-gray-400 font-bold uppercase">{ticket.userName}</span>
                          <span className={`px-2 py-0.5 rounded uppercase font-black ${
                            ticket.status === "open" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                            ticket.status === "in-progress" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" :
                            "bg-green-500/10 text-green-400 border border-green-500/20"
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white line-clamp-1 mt-1">{ticket.title}</h4>
                        <p className="text-[10px] text-gray-400 line-clamp-1 leading-normal italic">"{ticket.description}"</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Chat drawer */}
            <div className="lg:col-span-7">
              {selectedTicket ? (
                <div className="p-6 rounded-3xl border border-white/10 glass-panel space-y-6">
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <div>
                      <span className="text-[8px] font-black uppercase text-cyber-secondary tracking-widest font-mono">Doubt Resolver Drawer</span>
                      <h4 className="text-xs sm:text-sm font-bold text-white leading-snug mt-1">{selectedTicket.title}</h4>
                    </div>
                    <div className="flex gap-2">
                      {selectedTicket.status !== "resolved" && (
                        <button
                          onClick={() => handleResolveTicket(selectedTicket._id)}
                          className="px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-lg text-[9px] font-black uppercase tracking-wider text-green-400 hover:bg-green-500/30 transition-colors"
                        >
                          Resolve
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedTicket(null)}
                        className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-[9px] font-black text-gray-300"
                      >
                        Hide
                      </button>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1 text-xs">
                    {selectedTicket.messages?.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${msg.sender === "student" ? "items-start" : "items-end"}`}
                      >
                        <div
                          className={`p-3 rounded-2xl max-w-[85%] leading-relaxed font-medium ${
                            msg.sender === "student"
                              ? "bg-white/5 border border-white/5 text-gray-200 rounded-tl-none"
                              : "bg-cyber-secondary/20 border border-cyber-secondary/30 text-white rounded-tr-none"
                          }`}
                        >
                          <span className="block text-[8px] font-black uppercase text-cyber-secondary mb-1">
                            {msg.senderName.split(" ")[0]} ({msg.sender.toUpperCase()})
                          </span>
                          {msg.message}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reply form */}
                  {selectedTicket.status !== "resolved" ? (
                    <form onSubmit={handleReplyChat} className="flex gap-2 pt-2 border-t border-white/5">
                      <input
                        type="text"
                        required
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Type expert guidance message..."
                        className="flex-1 bg-cyber-bg border border-white/5 rounded-xl px-3 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary"
                      />
                      <button
                        type="submit"
                        disabled={submittingChat}
                        className="px-4 py-3 bg-cyber-secondary text-cyber-bg font-black rounded-xl text-xs hover:scale-102 transition-transform shrink-0"
                      >
                        {submittingChat ? "..." : "Send Reply"}
                      </button>
                    </form>
                  ) : (
                    <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-2xl text-center text-[10px] text-green-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-green-400" />
                      <span>Doubt Marked Resolved. Chat Closed.</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-12 text-center rounded-3xl border border-white/5 bg-white/5 text-xs text-gray-500 font-medium">
                  Select a student doubt ticket from the left deck to view discussion and provide responses.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 4: ALERTS CABINET */}
        {activeTab === "alerts" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyber-primary" /> Faculty Announcements
              </h2>
            </div>

            {notifications.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-white/5 bg-white/5 text-xs text-gray-500 font-medium">
                No system announcements posted yet.
              </div>
            ) : (
              <div className="space-y-4 max-w-4xl mx-auto">
                {notifications.map((notify) => (
                  <div key={notify._id} className="p-5 rounded-2xl border border-white/5 glass-panel flex justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">{notify.title}</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">{notify.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user, token, refreshProfile, setUser, loading: authLoading } = useAuth();
  const router = useRouter();

  const [courses, setCourses] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Academics performance states
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [teacherStudents, setTeacherStudents] = useState([]);
  
  // Dashboard navigation tabs: "courses", "subscription", "history", "downloads", "support"
  const [activeTab, setActiveTab] = useState("courses");

  // Profile Settings Form states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", bio: "", profileImage: "" });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Support doubts state
  const [newTicketTitle, setNewTicketTitle] = useState("");
  const [newTicketDesc, setNewTicketDesc] = useState("");
  const [ticketMsg, setTicketMsg] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [chatMessage, setChatMessage] = useState("");
  const [submittingChat, setSubmittingChat] = useState(false);

  // Billing forms state
  const [billingForm, setBillingForm] = useState({ plan: "Premium", amount: 2999, transactionId: "", screenshotUrl: "" });
  const [submittingBilling, setSubmittingBilling] = useState(false);
  const [billingMsg, setBillingMsg] = useState("");
  
  // Toast notifications state
  const [toast, setToast] = useState({ message: "", type: "success" });

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      router.push("/login?tab=login");
      return;
    }

    // Direct route detection from homepage subscribe CTAs
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const tabParam = urlParams.get("tab");
      if (tabParam === "billing" || tabParam === "subscription") {
        setActiveTab("subscription");
      }
    }

    async function loadDashboardData() {
      try {
        await refreshProfile();
        
        // Fetch courses
        const cRes = await fetch("/api/courses");
        if (cRes.ok) {
          const cData = await cRes.json();
          setCourses(cData.courses || []);
        }

        // Fetch user tickets
        const tRes = await fetch("/api/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (tRes.ok) {
          const tData = await tRes.json();
          setTickets(tData.tickets || []);
        }

        // Fetch attendance & marks
        const attRes = await fetch("/api/teacher/attendance", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (attRes.ok) {
          const attData = await attRes.json();
          setAttendance(attData.attendance || []);
        }

        const marksRes = await fetch("/api/teacher/marks", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (marksRes.ok) {
          const marksData = await marksRes.json();
          setMarks(marksData.marks || []);
        }

        // Detect if user is teacher from JWT payload (fast and reactive)
        let isTeacher = false;
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          isTeacher = payload.role === 'teacher';
        } catch(e){}

        if (isTeacher) {
          const studRes = await fetch("/api/teacher/students", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (studRes.ok) {
            const studData = await studRes.json();
            setTeacherStudents(studData.students || []);
          }
        }

        // Fetch history & notifications
        fetchPayments();
        fetchNotifications();
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [token, authLoading]);

  // Seed Profile Form values when user profile loads
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        bio: user.bio || "",
        profileImage: user.profileImage || "",
      });
    }
  }, [user]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const fetchPayments = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/payments", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/notifications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccessMsg("");

    try {
      const res = await fetch("/api/auth/profile/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      });

      const data = await res.json();
      if (res.ok) {
        setProfileSuccessMsg("✓ Profile settings updated successfully!");
        showToast("Profile settings updated successfully!", "success");

        // Save the server-confirmed profile back into auth state and storage.
        const updatedUser = data.user || { ...user, ...profileForm };
        localStorage.setItem("ai_platform_user", JSON.stringify(updatedUser));
        setUser(updatedUser);

        setTimeout(() => {
          setProfileSuccessMsg("");
          setIsEditingProfile(false);
        }, 1500);
      } else {
        setProfileSuccessMsg(`✕ ${data.message || "Failed to update profile."}`);
        showToast(data.message || "Failed to update profile.", "error");
      }
    } catch (err) {
      console.error(err);
      setProfileSuccessMsg("✕ Connection error saving profile settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newTicketTitle.trim()) return;

    setSubmittingTicket(true);
    setTicketMsg("");

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "create",
          title: newTicketTitle,
          description: newTicketDesc,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setTickets((prev) => [data.ticket, ...prev]);
        setNewTicketTitle("");
        setNewTicketDesc("");
        setTicketMsg("✓ Support ticket opened successfully!");
        showToast("Support ticket launched successfully!", "success");
      } else {
        setTicketMsg(`✕ ${data.message || "Failed to create ticket"}`);
      }
    } catch (err) {
      console.error(err);
      setTicketMsg("✕ Network error sending request");
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleReplyChat = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedTicket) return;

    setSubmittingChat(true);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "reply",
          ticketId: selectedTicket._id,
          message: chatMessage,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSelectedTicket(data.ticket);
        setTickets((prev) => 
          prev.map((t) => (t._id === data.ticket._id ? data.ticket : t))
        );
        setChatMessage("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingChat(false);
    }
  };

  // Convert screenshot upload file directly to base64 URL string
  const handleScreenshotChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("File is too large. Max size is 2MB", "error");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBillingForm((prev) => ({ ...prev, screenshotUrl: reader.result }));
        showToast("Billing screenshot processed successfully!", "info");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBillingSubmit = async (e) => {
    e.preventDefault();
    if (!billingForm.transactionId.trim() || !billingForm.screenshotUrl) {
      showToast("Transaction ID and Receipt Screenshot are required", "warning");
      return;
    }

    setSubmittingBilling(true);
    setBillingMsg("");

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(billingForm)
      });

      const data = await res.json();
      if (res.ok) {
        setBillingMsg("✓ Payment receipt uploaded successfully! Admin is verifying.");
        showToast("Payment proof submitted! Pending admin review.", "success");
        setBillingForm({ plan: "Premium", amount: 2999, transactionId: "", screenshotUrl: "" });
        
        // Refresh local history and profile state (which should show subscription: pending)
        fetchPayments();
        refreshProfile();
      } else {
        setBillingMsg(`✕ ${data.message || "Failed to log payment proof"}`);
        showToast(data.message || "Transaction ID validation error", "error");
      }
    } catch (err) {
      console.error(err);
      setBillingMsg("✕ Server database connection error");
    } finally {
      setSubmittingBilling(false);
    }
  };

  const handleMarkNotificationRead = async (notifyId) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notificationId: notifyId })
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === notifyId ? { ...n, read: true } : n))
        );
        showToast("Marked unread notification as read", "info");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlanSelect = (selectedPlan) => {
    const amount = selectedPlan === "Premium" ? 2999 : 5999;
    setBillingForm((prev) => ({ ...prev, plan: selectedPlan, amount }));
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-t-cyber-primary border-white/5 animate-spin" />
        <p className="text-sm font-display text-cyber-primary animate-pulse font-semibold tracking-wider">SYNCHRONIZING SECURE DASHBOARD DATA...</p>
      </div>
    );
  }

  // Current Plan Values
  const currentPlan = user?.subscription?.plan || "Free";
  const currentStatus = user?.subscription?.status || "active";
  const expiryDate = user?.subscription?.expiresAt;
  
  // Calculate remaining days
  let daysRemaining = null;
  if (expiryDate && currentStatus === "active") {
    const diffTime = new Date(expiryDate) - new Date();
    daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }

  // Filter lists
  const enrolledCourses = courses.filter((c) => user?.enrolledCourses?.includes(c._id));
  const unreadNotifications = notifications.filter((n) => !n.read);

  // Dynamic QR Code link creation
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=upi://pay?pa=9571528101@axisbank%26pn=Nexus%2520AI%26am=${billingForm.amount}%26cu=INR`;

  if (user?.role === "teacher") {
    return (
      <TeacherDashboardView
        user={user}
        token={token}
        courses={courses}
        setCourses={setCourses}
        tickets={tickets}
        setTickets={setTickets}
        notifications={notifications}
        setNotifications={setNotifications}
        profileForm={profileForm}
        setProfileForm={setProfileForm}
        isEditingProfile={isEditingProfile}
        setIsEditingProfile={setIsEditingProfile}
        handleUpdateProfile={handleUpdateProfile}
        profileSuccessMsg={profileSuccessMsg}
        savingProfile={savingProfile}
        showToast={showToast}
        refreshProfile={refreshProfile}
        setUser={setUser}
        attendance={attendance}
        setAttendance={setAttendance}
        marks={marks}
        setMarks={setMarks}
        teacherStudents={teacherStudents}
        setTeacherStudents={setTeacherStudents}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative">
      
      {/* Dynamic Toast Feedback overlay */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
      
      {/* Glowing Ambient Light Orbs */}
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-cyber-primary/5 rounded-full blur-[80px] -z-10 animate-pulse" />
      <div className="absolute bottom-10 left-10 w-[250px] h-[250px] bg-cyber-secondary/5 rounded-full blur-[80px] -z-10" />

      {/* 1. Header Profile & Plan summary block */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 p-8 rounded-3xl border border-white/5 glass-panel relative overflow-hidden">
        
        {/* Decorative corner grid glow */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-transparent to-cyber-primary/10 rounded-bl-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative shrink-0">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyber-primary via-cyber-secondary to-cyan-300 blur-lg opacity-35" />
            <div className="relative w-28 h-28 rounded-full p-1 bg-white/5 border border-white/10 shadow-neon-cyan">
              <img
                src={profileForm.profileImage || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=320"}
                alt={user?.name || "Profile avatar"}
                className="w-full h-full rounded-full object-cover border border-white/10"
              />
            </div>
          </div>
          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-cyber-secondary font-mono">
                Nexus Student Cohort
              </span>
              
              {/* Active Plan Indicator */}
              <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border font-mono ${
                currentPlan === "Pro" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-neon-cyan animate-pulse" :
                currentPlan === "Premium" ? "bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-neon-purple" :
                "bg-gray-500/10 text-gray-400 border-white/5"
              }`}>
                {currentPlan} Member
              </span>

              {/* Status Indicator */}
              {currentStatus === "pending" && (
                <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 animate-pulse">
                  Verification Pending
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-black text-white">{user?.name}</h1>
            <p className="text-xs text-gray-400 max-w-xl italic">"{profileForm.bio || "No biography details added to student profile yet."}"</p>
          </div>
        </div>

        {/* Expiry / Days Remaining Stats */}
        <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 shrink-0 w-full lg:w-auto">
          <div className="text-left sm:text-center">
            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Billing Counter</span>
            <h3 className="text-lg font-black text-white mt-0.5 flex items-center gap-1.5 justify-center">
              {currentPlan === "Free" ? (
                "Lifetime Access"
              ) : currentStatus === "pending" ? (
                <span className="text-yellow-400">Awaiting Audit</span>
              ) : daysRemaining !== null ? (
                <>
                  <Calendar className="w-4 h-4 text-cyber-secondary" />
                  <span>{daysRemaining} Days Left</span>
                </>
              ) : (
                <span className="text-red-400">Plan Expired</span>
              )}
            </h3>
          </div>
          
          <button
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-gray-200 flex items-center gap-1.5 self-center"
          >
            {isEditingProfile ? (
              <>
                <X className="w-3.5 h-3.5 text-red-400" /> Close Editor
              </>
            ) : (
              <>
                <Edit2 className="w-3.5 h-3.5 text-cyber-secondary" /> Profile Customizer
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Profile Settings Customizer */}
      <AnimatePresence>
        {isEditingProfile && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleUpdateProfile} 
            className="p-6 rounded-3xl border border-cyber-primary/20 bg-cyber-primary/5 space-y-6 overflow-hidden"
          >
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-cyber-secondary" /> Customizer Settings Panel
              </h3>
              {profileSuccessMsg && (
                <span className="text-xs font-bold text-cyber-secondary animate-pulse">{profileSuccessMsg}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Display Public Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary transition-colors"
                />
              </div>
              <div>
                <ProfileImagePicker
                  value={profileForm.profileImage}
                  onChange={(profileImage) => setProfileForm({ ...profileForm, profileImage })}
                  label="Avatar Photo"
                  description="Use the same avatar in the header, dashboard cards, and profile state."
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Public Biography</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Share your coding pathway highlights..."
                className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyber-secondary transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 bg-cyber-primary text-white rounded-xl text-xs font-bold shadow-neon-purple hover:scale-102 transition-transform flex items-center justify-center gap-1.5"
            >
              {savingProfile ? (
                <div className="w-4 h-4 rounded-full border-2 border-t-white border-white/10 animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Profile Details
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* 2. Navigation Tab Selector */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white/5 border border-white/5 rounded-2xl w-full overflow-x-auto">
        <button
          onClick={() => setActiveTab("courses")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "courses" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <GraduationCap className="w-4 h-4" /> My Pathway
        </button>
        <button
          onClick={() => setActiveTab("subscription")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "subscription" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <CreditCard className="w-4 h-4" /> Subscription Center
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "history" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <History className="w-4 h-4" /> Billing History ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab("downloads")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "downloads" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <Download className="w-4 h-4" /> Exclusive Downloads
        </button>
        <button
          onClick={() => setActiveTab("support")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "support" ? "bg-cyber-secondary text-cyber-bg font-black shadow-neon-cyan" : "text-gray-400 hover:text-white"
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Instructor doubts ({tickets.length})
        </button>
        
        {/* Inbox Alerts Icon Trigger */}
        <button
          onClick={() => setActiveTab("notifications")}
          className={`relative ml-auto px-4 py-2.5 text-xs font-bold uppercase rounded-xl transition-colors flex items-center gap-1.5 ${
            activeTab === "notifications" ? "bg-cyber-primary text-white shadow-neon-purple font-black" : "text-gray-400 hover:text-white"
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Alerts</span>
          {unreadNotifications.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 border border-cyber-bg text-[9px] text-white flex items-center justify-center font-bold animate-bounce shadow-lg">
              {unreadNotifications.length}
            </span>
          )}
        </button>
      </div>

      {/* 3. TABS MAIN FRAME */}
      <div className="min-h-[400px]">

        {/* TAB A: MY PATHWAY (Active Courses & Credentials) */}
        {activeTab === "courses" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Courses Column (Col-span-8) */}
            <div className="lg:col-span-8 space-y-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-cyber-secondary" /> Active Cohorts Syllabus
                </h2>
                <Link href="/courses" className="text-xs font-bold text-cyber-secondary hover:underline flex items-center gap-0.5">
                  Browse Catalog <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-white/5 bg-white/5 space-y-4">
                  <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                    You have not registered for any courses yet. Paid plan members are automatically enrolled in advanced masterclasses.
                  </p>
                  <Link
                    href="/courses"
                    className="inline-flex py-3 px-6 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white shadow-neon-purple uppercase tracking-wider"
                  >
                    Select a Syllabus
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {enrolledCourses.map((course) => (
                    <div key={course._id} className="p-5 rounded-2xl border border-white/5 glass-panel flex flex-col justify-between space-y-4 relative group">
                      <div className="space-y-2">
                        <span className="text-[8px] font-black uppercase text-cyber-secondary tracking-widest font-mono">
                          {course.category}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-cyber-secondary transition-colors line-clamp-1">
                          {course.title}
                        </h4>
                        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                        <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Open Classroom</span>
                        <Link
                          href={`/courses/${course._id}`}
                          className="text-xs font-bold text-cyber-primary hover:text-white transition-colors flex items-center gap-1"
                        >
                          Open Classroom <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cabinet column (Col-span-4) */}
            <div className="lg:col-span-4 space-y-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-400" /> Credentials Cabinet
                </h2>
              </div>

              {user?.certificates?.length === 0 ? (
                <div className="p-6 text-center rounded-2xl border border-white/5 bg-white/5">
                  <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                    Complete 100% of lessons in any module to unlock a verified SHA-256 digital certificate!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {user?.certificates?.map((cert, index) => (
                    <div key={index} className="p-5 rounded-2xl border border-yellow-500/10 bg-gradient-to-tr from-yellow-500/5 to-transparent flex flex-col justify-between min-h-[140px]">
                      <div className="space-y-2">
                        <div className="inline-flex p-1.5 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 rounded-lg">
                          <Award className="w-4 h-4" />
                        </div>
                        <h4 className="text-[8px] font-black uppercase text-gray-400 tracking-wider">Verified Completion Certificate</h4>
                        <h3 className="text-sm font-bold text-white leading-snug">{cert.courseTitle}</h3>
                      </div>
                      
                      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[9px] text-gray-500 font-semibold mt-2">
                        <span className="font-mono">{cert.hash}</span>
                        <Link
                          href={`/courses/${cert.courseId}`}
                          className="text-cyber-secondary hover:underline flex items-center gap-0.5"
                        >
                          Verify Link
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB B: SUBSCRIPTION CENTER (Checkout & Activation) */}
        {activeTab === "subscription" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Payment Portal Form (Col-span-7) */}
            <form onSubmit={handleBillingSubmit} className="lg:col-span-7 p-6 sm:p-8 rounded-3xl border border-white/10 glass-panel space-y-6">
              
              <div className="flex flex-wrap items-center justify-between border-b border-white/5 pb-4 gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-5 h-5 text-cyber-secondary" /> Subscription Activation Portal
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1">Select plan, scan the generated UPI QR Code, and upload proof.</p>
                </div>
                {billingMsg && (
                  <span className="text-[10px] font-bold text-cyber-secondary animate-pulse">{billingMsg}</span>
                )}
              </div>

              {/* Tiers Switcher selector */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handlePlanSelect("Premium")}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between min-h-[90px] transition-all duration-300 ${
                    billingForm.plan === "Premium" 
                      ? "bg-purple-950/20 border-cyber-primary shadow-neon-purple"
                      : "bg-white/5 border-white/5 hover:border-white/10"
                  }`}
                >
                  <span className="text-[9px] font-black uppercase text-gray-400 tracking-wider">Premium Access</span>
                  <div className="mt-2">
                    <span className="text-2xl font-black text-white">₹2,999</span>
                    <span className="text-[10px] text-gray-500 font-semibold"> / mo</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlanSelect("Pro")}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between min-h-[90px] transition-all duration-300 ${
                    billingForm.plan === "Pro" 
                      ? "bg-cyan-950/20 border-cyber-secondary shadow-neon-cyan"
                      : "bg-white/5 border-white/5 hover:border-white/10"
                  }`}
                >
                  <span className="text-[9px] font-black uppercase text-gray-400 tracking-wider">Pro Masterclass</span>
                  <div className="mt-2">
                    <span className="text-2xl font-black text-white">₹5,999</span>
                    <span className="text-[10px] text-gray-500 font-semibold"> / mo</span>
                  </div>
                </button>
              </div>

              {/* UPI & Transaction details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Scan & Pay via UPI</span>
                    <p className="text-xs font-semibold text-gray-300 leading-normal">
                      Send the designated plan amount to:
                    </p>
                    <div className="p-3 bg-cyber-bg border border-white/5 rounded-xl flex items-center justify-between text-xs font-bold text-cyber-secondary font-mono mt-1">
                      <span>9571528101@axisbank</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText("9571528101@axisbank");
                          showToast("UPI ID copied to clipboard!", "info");
                        }}
                        className="text-[9px] text-white bg-white/10 hover:bg-white/15 px-2 py-1 rounded transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">UPI Reference / Transaction ID</label>
                    <input
                      type="text"
                      required
                      value={billingForm.transactionId}
                      onChange={(e) => setBillingForm({ ...billingForm, transactionId: e.target.value })}
                      placeholder="Enter 12-digit transaction reference"
                      className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary transition-colors font-mono"
                    />
                  </div>
                </div>

                {/* QR Code Container */}
                <div className="flex flex-col items-center justify-center p-4 rounded-3xl border border-white/5 bg-white/5 space-y-2 relative overflow-hidden group">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Dynamic QR Code</span>
                  <div className="p-2 bg-white rounded-2xl shrink-0 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={qrCodeUrl}
                      alt="UPI QR Code"
                      className="w-[140px] h-[140px]"
                    />
                  </div>
                  <span className="text-[8px] text-cyber-secondary font-mono font-bold uppercase tracking-widest text-center mt-1">Amount: ₹{billingForm.amount}</span>
                </div>
              </div>

              {/* Upload Screenshots Base64 */}
              <div className="p-5 rounded-2xl border border-white/5 bg-white/5 space-y-3">
                <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider">Upload Transaction Screenshot</span>
                
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-full sm:w-auto">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="px-5 py-3.5 bg-cyber-bg border border-white/10 hover:border-white/20 text-xs font-bold text-gray-200 text-center rounded-xl transition-all cursor-pointer">
                      Select Payment Receipt Image
                    </div>
                  </div>

                  {billingForm.screenshotUrl ? (
                    <div className="flex items-center gap-2 text-xs text-green-400 font-semibold">
                      <CheckCircle className="w-4 h-4" />
                      <span>Screenshot loaded! ({Math.round(billingForm.screenshotUrl.length / 1024)} KB)</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-gray-500 italic">No image file staged. Max 2MB limit.</span>
                  )}
                </div>

                {/* Thumbnail Preview */}
                {billingForm.screenshotUrl && (
                  <div className="p-2 border border-white/5 rounded-xl bg-cyber-bg w-24 h-24 overflow-hidden mt-2">
                    <img
                      src={billingForm.screenshotUrl}
                      alt="Thumbnail Receipt"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submittingBilling}
                className="w-full py-4 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white shadow-neon-purple hover:scale-[1.01] active:scale-98 transition-all uppercase tracking-widest"
              >
                {submittingBilling ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-t-white border-white/10 animate-spin" />
                    <span>Verifying Cryptographic Logs...</span>
                  </div>
                ) : (
                  <span>Submit Payment Verification</span>
                )}
              </button>
            </form>

            {/* Plans Features comparison Matrix (Col-span-5) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-3xl border border-white/5 bg-white/5 space-y-6">
                <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-cyber-secondary animate-pulse" /> Cohorts Perks Matrix
                </h3>

                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-2xl bg-cyber-bg/40 border border-white/5 space-y-2">
                    <span className="text-[9px] font-black uppercase text-purple-400 tracking-wider">Premium Access Includes:</span>
                    <ul className="space-y-2 text-gray-300">
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-purple-400" />
                        <span>Advanced Deep Learning Masterclasses</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-purple-400" />
                        <span>Cryptographic certs & verification hash</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-purple-400" />
                        <span>Python notebooks & core data directories</span>
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-cyber-bg/40 border border-cyan-500/10 space-y-2 shadow-neon-cyan">
                    <span className="text-[9px] font-black uppercase text-cyan-400 tracking-wider">Pro Masterclass Includes:</span>
                    <ul className="space-y-2 text-gray-300">
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                        <span className="font-semibold text-white">1-on-1 private mentoring checks</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                        <span>Next.js Fullstack SaaS templates</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                        <span>Docker cloud container deployment setup</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                        <span>Priority live chat & WhatsApp lines</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB C: BILLING HISTORY (Purchase Proofs Log) */}
        {activeTab === "history" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                <History className="w-5 h-5 text-cyber-secondary" /> Purchase Proofs Log
              </h2>
              <button
                onClick={fetchPayments}
                className="text-xs font-bold text-cyber-secondary hover:underline"
              >
                Refresh Log
              </button>
            </div>

            {payments.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-white/5 bg-white/5">
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                  No payment verification requests logged. Initiate a subscription in the Subscription Center tab.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {payments.map((pay) => (
                  <div 
                    key={pay._id} 
                    className={`p-6 rounded-2xl border bg-cyber-bg/40 glass-panel grid grid-cols-1 md:grid-cols-12 gap-6 items-center ${
                      pay.status === "verified" ? "border-emerald-500/10" :
                      pay.status === "rejected" ? "border-rose-500/10" :
                      "border-yellow-500/10 animate-pulse-glow"
                    }`}
                  >
                    {/* Plan details (Col-span-4) */}
                    <div className="md:col-span-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          pay.status === "verified" ? "bg-emerald-500/10 text-emerald-400" :
                          pay.status === "rejected" ? "bg-rose-500/10 text-rose-400" :
                          "bg-yellow-500/10 text-yellow-400"
                        }`}>
                          {pay.status}
                        </span>
                        <span className="text-[10px] text-gray-500 font-semibold font-mono">{new Date(pay.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{pay.plan} Plan Upgrade</h4>
                      <p className="text-xs font-semibold text-cyber-secondary font-mono">{pay.transactionId}</p>
                    </div>

                    {/* Screenshot thumbnail (Col-span-3) */}
                    <div className="md:col-span-3">
                      <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Receipt Stage</span>
                      <a 
                        href={pay.screenshotUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-block p-1 bg-white/5 border border-white/5 rounded-xl hover:border-white/10 transition-colors"
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-black flex items-center justify-center">
                          <img
                            src={pay.screenshotUrl}
                            alt="Receipt Capture"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </a>
                    </div>

                    {/* Details comments & Audit feedback (Col-span-5) */}
                    <div className="md:col-span-5 space-y-1.5 p-4 rounded-xl bg-white/5 border border-white/5 text-xs">
                      <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider">Administrative Comments</span>
                      <p className="text-gray-300 font-medium leading-relaxed italic">
                        {pay.status === "pending" && "Waiting for admin manual transaction matching against UPI ID 9571528101@axisbank."}
                        {pay.status === "verified" && (pay.feedback || "✓ Proof validated successfully. Subscription active.")}
                        {pay.status === "rejected" && `✕ Rejected: "${pay.feedback || "Invalid receipt image uploaded."}"`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB D: EXCLUSIVE DOWNLOADS (Locked assets based on tier) */}
        {activeTab === "downloads" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                <Download className="w-5 h-5 text-cyber-secondary" /> Premium Resources Catalog
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Asset 1: Free Tier */}
              <div className="p-6 rounded-2xl border border-white/5 bg-cyber-bg/40 glass-panel flex flex-col justify-between min-h-[180px]">
                <div className="space-y-2">
                  <div className="inline-flex p-2 bg-white/5 border border-white/5 rounded-xl text-gray-300">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h4 className="text-[8px] font-black uppercase text-gray-400 font-mono tracking-wider">Free Access Asset</h4>
                  <h3 className="text-sm font-bold text-white">AI Pathways Core Syllabus PDF</h3>
                  <p className="text-xs text-gray-400 leading-normal line-clamp-2">Complete structure breakdown of HTML, Python, and neural networks.</p>
                </div>
                <button
                  onClick={() => showToast("Free syllabus download triggered!", "success")}
                  className="w-full mt-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-bold text-white rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
              </div>

              {/* Asset 2: Premium Tier (Locked for Free) */}
              <div className={`p-6 rounded-2xl border glass-panel flex flex-col justify-between min-h-[180px] ${
                currentPlan === "Premium" || currentPlan === "Pro"
                  ? "border-purple-500/15 bg-purple-950/5"
                  : "border-white/5 bg-cyber-bg/40 opacity-70"
              }`}>
                <div className="space-y-2">
                  <div className="inline-flex p-2 bg-white/5 border border-white/5 rounded-xl text-purple-400">
                    {currentPlan === "Free" ? <Lock className="w-5 h-5 text-gray-500" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <h4 className="text-[8px] font-black uppercase text-purple-400 font-mono tracking-wider">Premium Access Asset</h4>
                  <h3 className="text-sm font-bold text-white">Backpropagation Math Jupyter Notebook</h3>
                  <p className="text-xs text-gray-400 leading-normal line-clamp-2">Mathematical derivatives, vector equations, and Python matrices.</p>
                </div>
                {currentPlan === "Free" ? (
                  <button
                    onClick={() => {
                      setActiveTab("subscription");
                      showToast("Please upgrade to Premium/Pro to unlock notebook files!", "warning");
                    }}
                    className="w-full mt-4 py-2 bg-white/5 border border-white/5 text-xs font-bold text-gray-500 rounded-xl cursor-pointer flex items-center justify-center gap-1"
                  >
                    <LockKeyhole className="w-3.5 h-3.5" /> Locked (Premium)
                  </button>
                ) : (
                  <button
                    onClick={() => showToast("Jupyter notebook package download triggered!", "success")}
                    className="w-full mt-4 py-2 bg-cyber-primary text-white text-xs font-bold rounded-xl shadow-neon-purple flex items-center justify-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Notebook
                  </button>
                )}
              </div>

              {/* Asset 3: Pro Tier (Locked for Free/Premium) */}
              <div className={`p-6 rounded-2xl border glass-panel flex flex-col justify-between min-h-[180px] ${
                currentPlan === "Pro"
                  ? "border-cyan-500/15 bg-cyan-950/5"
                  : "border-white/5 bg-cyber-bg/40 opacity-70"
              }`}>
                <div className="space-y-2">
                  <div className="inline-flex p-2 bg-white/5 border border-white/5 rounded-xl text-cyan-400">
                    {currentPlan !== "Pro" ? <Lock className="w-5 h-5 text-gray-500" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <h4 className="text-[8px] font-black uppercase text-cyan-400 font-mono tracking-wider">Pro Access Asset</h4>
                  <h3 className="text-sm font-bold text-white">Next.js Dockerized SaaS Template ZIP</h3>
                  <p className="text-xs text-gray-400 leading-normal line-clamp-2">Framer-motion bundles, API routes, JWT middlewares, and MongoDB hooks.</p>
                </div>
                {currentPlan !== "Pro" ? (
                  <button
                    onClick={() => {
                      setActiveTab("subscription");
                      showToast("Upgrade to Pro Plan to download Full SaaS Boilerplates!", "warning");
                    }}
                    className="w-full mt-4 py-2 bg-white/5 border border-white/5 text-xs font-bold text-gray-500 rounded-xl cursor-pointer flex items-center justify-center gap-1"
                  >
                    <LockKeyhole className="w-3.5 h-3.5" /> Locked (Pro Tier)
                  </button>
                ) : (
                  <button
                    onClick={() => showToast("Next.js Docker SaaS Template download triggered!", "success")}
                    className="w-full mt-4 py-2 bg-cyber-secondary text-cyber-bg text-xs font-bold rounded-xl shadow-neon-cyan flex items-center justify-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download SaaS ZIP
                  </button>
                )}
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB E: INBOX ALERTS (Real-time updates) */}
        {activeTab === "notifications" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyber-secondary" /> Inbox Alerts Tray
              </h2>
              <button
                onClick={fetchNotifications}
                className="text-xs font-bold text-cyber-secondary hover:underline"
              >
                Refresh Feeds
              </button>
            </div>

            {notifications.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-white/5 bg-white/5">
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                  No notifications recorded. System broadcast updates will appear here in real-time.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {notifications.map((notify) => (
                  <div 
                    key={notify._id} 
                    className={`p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                      notify.read 
                        ? "bg-cyber-bg/40 border-white/5 opacity-60" 
                        : "bg-gradient-to-r from-cyber-bg to-white/5 border-cyber-primary shadow-neon-purple"
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${notify.read ? "bg-white/5 text-gray-400" : "bg-cyber-primary text-white animate-pulse"}`}>
                      <Bell className="w-4 h-4" />
                    </div>
                    
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-white">{notify.title}</h4>
                        <span className="text-[9px] text-gray-500 font-semibold font-mono">{new Date(notify.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">{notify.message}</p>
                    </div>

                    {!notify.read && (
                      <button
                        onClick={() => handleMarkNotificationRead(notify._id)}
                        className="px-3 py-1.5 border border-white/10 hover:bg-white/5 rounded-lg text-[10px] font-bold text-white shrink-0"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB F: INSTRUCTOR DOUBTS (Support Tickets Chat) */}
        {activeTab === "support" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Create new Ticket form (Col-span-4) */}
            <div className="lg:col-span-4 p-6 rounded-3xl border border-white/10 glass-panel space-y-4">
              <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="w-5 h-5 text-cyber-secondary" /> File a doubt Thread
              </h3>

              {ticketMsg && (
                <p className="text-xs text-center font-bold text-cyber-secondary animate-pulse">
                  {ticketMsg}
                </p>
              )}

              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Doubt Topic</label>
                  <input
                    type="text"
                    required
                    value={newTicketTitle}
                    onChange={(e) => setNewTicketTitle(e.target.value)}
                    placeholder="e.g. Backpropagation shapes math problem"
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary"
                  />
                </div>
                
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Detailed Inquiry</label>
                  <textarea
                    rows={4}
                    required
                    value={newTicketDesc}
                    onChange={(e) => setNewTicketDesc(e.target.value)}
                    placeholder="Describe exactly where you are stuck, stage errors, and copy console scripts..."
                    className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="w-full py-3 bg-cyber-primary rounded-xl text-xs font-bold text-white shadow-neon-purple hover:scale-102 transition-transform flex items-center justify-center gap-1.5"
                >
                  {submittingTicket ? (
                    <div className="w-4 h-4 rounded-full border-2 border-t-white border-white/10 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Launch Doubt Ticket
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Support list column (Col-span-8) */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* Ticket List Tray (Col-span-5) */}
              <div className="md:col-span-5 p-6 rounded-3xl border border-white/10 glass-panel space-y-4 w-full">
                <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-5 h-5 text-cyber-primary" /> Active Doubts Threads
                </h3>

                {tickets.length === 0 ? (
                  <p className="text-xs text-gray-500 font-semibold text-center py-4">No active doubts tickets filed.</p>
                ) : (
                  <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                    {tickets.map((t) => (
                      <button
                        key={t._id}
                        type="button"
                        onClick={() => setSelectedTicket(selectedTicket?._id === t._id ? null : t)}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold flex flex-col gap-1 transition-all ${
                          selectedTicket?._id === t._id
                            ? "bg-white/5 border-cyber-primary"
                            : "bg-cyber-bg/40 border-white/5 hover:border-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                            t.status === "open" && "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse"
                          } ${
                            t.status === "in-progress" && "bg-cyber-primary/10 text-cyber-primary border border-cyber-primary/20"
                          } ${
                            t.status === "resolved" && "bg-green-500/10 text-green-400"
                          }`}>
                            {t.status}
                          </span>
                          <span className="text-[9px] text-gray-500 font-medium">{new Date(t.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <span className="text-white font-bold leading-snug line-clamp-1 mt-1">{t.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Chat Viewer (Col-span-7) */}
              <div className="md:col-span-7">
                {selectedTicket ? (
                  <div className="p-6 rounded-3xl border border-cyber-primary/20 bg-cyber-primary/5 space-y-4 animate-in slide-in-from-bottom-3 duration-300">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <div className="min-w-0">
                        <span className="text-[8px] font-black uppercase text-cyber-secondary font-mono tracking-widest block">Thread Dashboard</span>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display truncate max-w-[200px]">
                          {selectedTicket.title}
                        </h4>
                      </div>
                      <button
                        onClick={() => setSelectedTicket(null)}
                        className="text-xs text-gray-400 hover:text-white font-bold"
                      >
                        Hide Chat
                      </button>
                    </div>

                    {/* Chat messages tree */}
                    <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1 text-xs">
                      {selectedTicket.messages?.map((msg, index) => (
                        <div
                          key={index}
                          className={`flex flex-col ${msg.sender === "student" ? "items-end" : "items-start"}`}
                        >
                          <div
                            className={`p-3 rounded-2xl max-w-[85%] leading-relaxed font-medium ${
                              msg.sender === "student"
                                ? "bg-cyber-primary/30 border border-cyber-primary/40 text-white rounded-tr-none"
                                : "bg-white/5 border border-white/5 text-gray-200 rounded-tl-none"
                            }`}
                          >
                            <span className="block text-[8px] font-black uppercase text-cyber-secondary mb-1">
                              {msg.senderName.split(" ")[0]}
                            </span>
                            {msg.message}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Chat Reply Input */}
                    {selectedTicket.status !== "resolved" ? (
                      <form onSubmit={handleReplyChat} className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          placeholder="Reply to instructor..."
                          className="flex-1 bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-primary"
                        />
                        <button
                          type="submit"
                          disabled={submittingChat}
                          className="px-4 py-2 bg-cyber-primary rounded-xl text-xs font-bold text-white hover:scale-102 transition-transform shrink-0"
                        >
                          {submittingChat ? "..." : "Send"}
                        </button>
                      </form>
                    ) : (
                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-center text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-green-400" />
                        <span>Question marked resolved. Thread closed.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 rounded-3xl border border-white/5 bg-white/5 text-center text-xs text-gray-500 font-medium">
                    Select a doubts support thread to engage in live chat replies.
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        )}

      </div>

    </div>
  );
}
