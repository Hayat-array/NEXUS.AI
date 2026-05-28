"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Database, 
  Users, 
  BookOpen, 
  TrendingUp, 
  Terminal, 
  PlusCircle, 
  MessageSquare, 
  Check, 
  X, 
  Trash2, 
  Edit3, 
  Eye,
  Send,
  Plus,
  FolderOpen,
  Edit2,
  Save,
  CreditCard,
  Bell,
  Sliders,
  DollarSign,
  AlertTriangle,
  Info,
  ExternalLink,
  ShieldAlert
} from "lucide-react";
import Toast from "@/components/Toast";
import ProfileImagePicker from "@/components/ProfileImagePicker";

export default function AdminDashboard() {
  const { user, token, setUser, refreshProfile } = useAuth();
  const router = useRouter();
  const isTeacher = user?.role === "teacher";
  const isAdmin = user?.role === "admin";

  const [courses, setCourses] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [adminMsg, setAdminMsg] = useState("");
  
  // Custom Toast Notifier state
  const [toast, setToast] = useState({ message: "", type: "success" });

  // Admin Profile Settings states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", bio: "", profileImage: "" });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Active Audit Payment State
  const [selectedAuditPayment, setSelectedAuditPayment] = useState(null);
  const [auditFeedbackText, setAuditFeedbackText] = useState("");
  const [auditingPayment, setAuditingPayment] = useState(false);

  // User Row Editor State
  const [editingUserRow, setEditingUserRow] = useState(null);
  const [userRowForm, setUserRowForm] = useState({ plan: "Free", status: "active", role: "student" });
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [savingUserRow, setSavingUserRow] = useState(false);

  // Broadcaster State
  const [broadcastForm, setBroadcastForm] = useState({ userId: "all", title: "", message: "" });
  const [broadcasting, setBroadcasting] = useState(false);

  // Course Builder States
  const [editingCourse, setEditingCourse] = useState(null); // null if creating
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    category: "Artificial Intelligence",
    difficulty: "beginner",
    duration: "10 hours",
    instructor: "Hayat Ali",
    price: 0,
    thumbnail: "",
    videoUrl: "",
    resources: [],
    modules: [],
  });

  // Modules constructor helper states
  const [modTitle, setModTitle] = useState("");
  const [lesTitle, setLesTitle] = useState("");
  const [lesDuration, setLesDuration] = useState("15 min");
  const [lesNotes, setLesNotes] = useState("");
  const [selectedModIndex, setSelectedModIndex] = useState(0);

  // Tickets support states
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [adminReplyText, setAdminReplyText] = useState("");

  // visual layout tabs: "analytics", "payments", "users", "broadcast", "courses", "support"
  const [activeAdminTab, setActiveAdminTab] = useState("analytics");

  useEffect(() => {
    if (!token) {
      router.push("/login?tab=login");
      return;
    }

    async function loadAdminData() {
      try {
        await refreshProfile();

        // Fetch courses
        const cRes = await fetch("/api/courses");
        if (cRes.ok) {
          const cData = await cRes.json();
          setCourses(cData.courses || []);
        }

        // Fetch tickets
        const tRes = await fetch("/api/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (tRes.ok) {
          const tData = await tRes.json();
          setTickets(tData.tickets || []);
        }

        // Fetch users & payments for admins only
        if (isAdmin) {
          fetchUsers();
          fetchPayments();
        }
      } catch (err) {
        console.error("Admin load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();
  }, [token, isAdmin]);

  // Auth gate check
  useEffect(() => {
    if (user && user.role !== "admin" && user.role !== "teacher") {
      router.push("/dashboard");
    }
    if (user?.role === "teacher" && ["payments", "users", "broadcast"].includes(activeAdminTab)) {
      setActiveAdminTab("courses");
    }
    if (user) {
      setProfileForm({
        name: user.name || "",
        bio: user.bio || "",
        profileImage: user.profileImage || "",
      });
    }
  }, [user, activeAdminTab]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const fetchUsers = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPayments = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/payments?all=true", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPaymentsList(data.payments || []);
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
        setProfileSuccessMsg("✓ Admin settings synchronized successfully!");
        showToast("Admin profile updated successfully!", "success");
        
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
      }
    } catch (err) {
      console.error(err);
      setProfileSuccessMsg("✕ Connection error saving profile settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  // 1. UPI Payment Audit Verification Submission
  const handleAuditPayment = async (status) => {
    if (!selectedAuditPayment) return;
    setAuditingPayment(true);

    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          paymentId: selectedAuditPayment._id,
          status,
          feedback: auditFeedbackText,
        })
      });

      const data = await res.json();
      if (res.ok) {
        showToast(
          status === "verified" 
            ? "Payment verified! Plan activated." 
            : "Payment proof rejected.", 
          status === "verified" ? "success" : "error"
        );
        setSelectedAuditPayment(null);
        setAuditFeedbackText("");
        
        // Refresh directory & payments log
        fetchPayments();
        fetchUsers();
      } else {
        showToast(data.message || "Auditing sequence failed", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Server connection error during auditing", "error");
    } finally {
      setAuditingPayment(false);
    }
  };

  // 2. Student Directory inline edits & deletions
  const handleSaveUserRow = async (userId) => {
    setSavingUserRow(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          plan: userRowForm.plan,
          status: userRowForm.status,
          role: userRowForm.role,
        })
      });

      const data = await res.json();
      if (res.ok) {
        showToast("User subscription manually updated!", "success");
        setEditingUserRow(null);
        fetchUsers();
      } else {
        showToast(data.message || "Failed to override plan", "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingUserRow(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("CRITICAL ACCORDION: Are you sure you want to permanently delete this user from database? This action is irreversible.")) return;

    try {
      const res = await fetch(`/api/admin/users?userId=${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        showToast("User account deleted successfully", "success");
        fetchUsers();
      } else {
        showToast(data.message || "Deletion safety block active", "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 3. Broadcast Alert form dispatch
  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    if (!broadcastForm.title.trim() || !broadcastForm.message.trim()) return;
    setBroadcasting(true);

    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: broadcastForm.userId === "all" ? null : broadcastForm.userId,
          title: broadcastForm.title,
          message: broadcastForm.message,
        })
      });

      const data = await res.json();
      if (res.ok) {
        showToast("Alert successfully pushed to queues!", "success");
        setBroadcastForm({ userId: "all", title: "", message: "" });
      } else {
        showToast(data.message || "Failed to dispatch notification", "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBroadcasting(false);
    }
  };

  // 4. Course Builder catalogers
  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAdminMsg("");

    try {
      const url = editingCourse ? `/api/courses/${editingCourse._id}` : "/api/courses";
      const method = editingCourse ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(courseForm),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(editingCourse ? "Course updated!" : "New course added!", "success");
        
        // Refresh catalog
        const listRes = await fetch("/api/courses");
        if (listRes.ok) {
          const listData = await listRes.json();
          setCourses(listData.courses || []);
        }

        handleCancelEdit();
      } else {
        showToast(data.message || "Failed to catalog course", "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm("Are you sure you want to delete this course from the public catalog?")) return;

    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setCourses(courses.filter((c) => c._id !== courseId));
        showToast("Course deleted successfully!", "success");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSelect = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description,
      category: course.category,
      difficulty: course.difficulty,
      duration: course.duration,
      instructor: course.instructor,
      price: course.price,
      thumbnail: course.thumbnail,
      videoUrl: course.videoUrl,
      resources: course.resources || [],
      modules: course.modules || [],
    });
    setActiveAdminTab("courses");
  };

  const handleCancelEdit = () => {
    setEditingCourse(null);
    setCourseForm({
      title: "",
      description: "",
      category: "Artificial Intelligence",
      difficulty: "beginner",
      duration: "10 hours",
      instructor: "Hayat Ali",
      price: 0,
      thumbnail: "",
      videoUrl: "",
      resources: [],
      modules: [],
    });
  };

  const handleAddModule = () => {
    if (!modTitle.trim()) return;
    setCourseForm((prev) => ({
      ...prev,
      modules: [...prev.modules, { title: modTitle, lessons: [] }],
    }));
    setModTitle("");
  };

  const handleAddLesson = () => {
    if (!lesTitle.trim()) return;
    setCourseForm((prev) => {
      const copy = { ...prev };
      if (!copy.modules[selectedModIndex]) return prev;
      
      copy.modules[selectedModIndex].lessons.push({
        title: lesTitle,
        duration: lesDuration,
        videoUrl: "",
        notes: lesNotes,
      });

      return copy;
    });

    setLesTitle("");
    setLesNotes("");
  };

  // 5. Support Doubt tickets
  const handleReplyTicket = async (e) => {
    e.preventDefault();
    if (!adminReplyText.trim() || !selectedTicket) return;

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
          message: adminReplyText,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSelectedTicket(data.ticket);
        setTickets((prev) => 
          prev.map((t) => (t._id === data.ticket._id ? data.ticket : t))
        );
        setAdminReplyText("");
        showToast("Reply sent to student!", "success");
      }
    } catch (err) {
      console.error(err);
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
        showToast("Ticket marked resolved!", "info");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-t-cyber-secondary border-white/5 animate-spin" />
        <p className="text-sm font-display text-cyber-secondary animate-pulse font-semibold tracking-wider">CONNECTING ADMIN KERNEL CONTROLLER...</p>
      </div>
    );
  }

  // Real-Time Analytics Calculations
  const payingUsers = usersList.filter((u) => u.subscription && u.subscription.plan !== "Free" && u.subscription.status === "active");
  const pendingPayments = paymentsList.filter((p) => p.status === "pending");
  const verifiedRevenue = paymentsList
    .filter((p) => p.status === "verified")
    .reduce((sum, p) => sum + p.amount, 0);

  // Search filter
  const filteredUsers = usersList.filter(
    (u) => 
      u.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative">
      
      {/* Toast Feedback popup overlay */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
      
      {/* Top Header Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-white/5 pb-6">
        <div className="flex items-center gap-4">
          <img
            src={profileForm.profileImage || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200"}
            alt="Admin DP"
            className="w-16 h-16 rounded-full border-2 border-cyber-secondary shadow-neon-cyan shrink-0 object-cover"
          />
          <div>
            <span className="text-[10px] font-black uppercase text-cyber-secondary tracking-widest font-mono">
              {isTeacher ? "Teaching Staff Console" : "Core Systems Administrator"}
            </span>
            <h1 className="text-xl sm:text-2xl font-display font-black text-white flex items-center gap-2 mt-0.5">
              <Database className="w-6 h-6 text-cyber-secondary animate-pulse" /> {isTeacher ? "Nexus Teacher Console" : "Nexus Core Admin"}
            </h1>
          </div>
        </div>

        {/* Tab Controls Menu */}
        <div className="flex flex-wrap items-center gap-2 p-1 bg-white/5 border border-white/5 rounded-2xl">
          <button
            onClick={() => setActiveAdminTab("analytics")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors ${
              activeAdminTab === "analytics" ? "bg-cyber-secondary text-cyber-bg font-black" : "text-gray-400 hover:text-white"
            }`}
          >
            Analytics
          </button>
          {isAdmin && (
            <button
              onClick={() => { setActiveAdminTab("payments"); setSelectedAuditPayment(null); }}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
                activeAdminTab === "payments" ? "bg-cyber-secondary text-cyber-bg font-black" : "text-gray-400 hover:text-white"
              }`}
            >
              <span>UPI Auditor</span>
              {pendingPayments.length > 0 && (
                <span className="w-4 h-4 bg-amber-500 text-[9px] text-cyber-bg font-black rounded-full flex items-center justify-center animate-bounce">
                  {pendingPayments.length}
                </span>
              )}
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => setActiveAdminTab("users")}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
                activeAdminTab === "users" ? "bg-cyber-secondary text-cyber-bg font-black" : "text-gray-400 hover:text-white"
              }`}
            >
              Directory ({usersList.length})
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => setActiveAdminTab("broadcast")}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
                activeAdminTab === "broadcast" ? "bg-cyber-secondary text-cyber-bg font-black" : "text-gray-400 hover:text-white"
              }`}
            >
              Broadcaster
            </button>
          )}
          <button
            onClick={() => setActiveAdminTab("courses")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors ${
              activeAdminTab === "courses" ? "bg-cyber-secondary text-cyber-bg font-black" : "text-gray-400 hover:text-white"
            }`}
          >
            Courses ({courses.length})
          </button>
          <button
            onClick={() => setActiveAdminTab("support")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center gap-1.5 ${
              activeAdminTab === "support" ? "bg-cyber-secondary text-cyber-bg font-black" : "text-gray-400 hover:text-white"
            }`}
          >
            Queries ({tickets.filter((t) => t.status === "open" || t.status === "in-progress").length})
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setIsEditingProfile(!isEditingProfile)}
          className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-gray-200 flex items-center gap-1.5"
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
                <Edit2 className="w-5 h-5 text-cyber-secondary" /> Admin Profile Settings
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
                  description="Use the same avatar in the admin header, navbar, and dashboard state."
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Public Biography</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Share your leadership and platform notes..."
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

      {/* 1. ANALYTICS HUB VIEW */}
      {activeAdminTab === "analytics" && (
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-6 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Total User Cohort</p>
                <h3 className="text-2xl font-display font-black text-white mt-1">{usersList.length}</h3>
              </div>
              <Users className="w-8 h-8 text-cyber-secondary" />
            </div>

            <div className="p-6 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Active Paid Subs</p>
                <h3 className="text-2xl font-display font-black text-white mt-1">{payingUsers.length}</h3>
              </div>
              <Sliders className="w-8 h-8 text-cyber-primary" />
            </div>

            <div className="p-6 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Verified UPI Revenue</p>
                <h3 className="text-2xl font-display font-black text-green-400 mt-1">₹{verifiedRevenue}</h3>
              </div>
              <DollarSign className="w-8 h-8 text-green-400 animate-pulse" />
            </div>

            <div className="p-6 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Pending UPI Audits</p>
                <h3 className="text-2xl font-display font-black text-amber-500 mt-1">{pendingPayments.length}</h3>
              </div>
              <CreditCard className="w-8 h-8 text-amber-400" />
            </div>

          </div>

          {/* Simulated Logs console */}
          <div className="p-6 rounded-3xl border border-white/10 glass-panel space-y-4">
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-5 h-5 text-cyber-secondary" /> Administrative system console
            </h3>

            <div className="bg-black/50 border border-white/5 rounded-2xl p-4 font-mono text-[11px] text-gray-400 space-y-2 h-[200px] overflow-y-auto">
              <p className="text-green-400">[SYSTEM] -- Database connection pools operational.</p>
              <p>[AUDIT] -- Verified UPI logs fetched. Active paying sum calculated at: ₹{verifiedRevenue}.</p>
              <p className="text-cyber-secondary">[AUTH] -- Administrative security credentials successfully verified.</p>
              <p className="text-yellow-400">[DOUBTS] -- instructor socket connected. {tickets.filter(t => t.status === "open").length} open queries pending.</p>
              <p className="text-green-400">[NOTIFS] -- Broadcast alerting lines operational.</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. UPI PAYMENTS AUDITOR TAB (Audit Submitted Receipts) */}
      {activeAdminTab === "payments" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-300">
          
          {/* Left Side: Submitted Payment Timelines (Col-span-5) */}
          <div className="lg:col-span-5 p-6 rounded-3xl border border-white/10 glass-panel space-y-4 w-full">
            <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-5 h-5 text-cyber-secondary" /> UPI Submissions Queue
            </h3>

            {paymentsList.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-8">No payments logged in the database yet.</p>
            ) : (
              <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
                {paymentsList.map((pay) => (
                  <button
                    key={pay._id}
                    type="button"
                    onClick={() => {
                      setSelectedAuditPayment(pay);
                      setAuditFeedbackText(pay.feedback || "");
                    }}
                    className={`w-full text-left p-4 rounded-xl border text-xs flex flex-col gap-1.5 transition-all ${
                      selectedAuditPayment?._id === pay._id 
                        ? "bg-white/5 border-cyber-primary shadow-neon-purple"
                        : "bg-cyber-bg/40 border-white/5 hover:border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                        pay.status === "verified" ? "bg-green-500/10 text-green-400" :
                        pay.status === "rejected" ? "bg-red-500/10 text-red-400" :
                        "bg-yellow-500/10 text-yellow-400 animate-pulse border border-yellow-500/20"
                      }`}>
                        {pay.status}
                      </span>
                      <span className="text-[9px] text-gray-500 font-semibold font-mono">{new Date(pay.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div>
                      <h4 className="text-white font-bold leading-snug">{pay.userName} ({pay.plan})</h4>
                      <p className="text-xs text-gray-400 mt-0.5">Amount: ₹{pay.amount} -- Txn: <span className="font-mono text-cyber-secondary font-bold">{pay.transactionId}</span></p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Side: Screenshot audit workbench (Col-span-7) */}
          <div className="lg:col-span-7">
            {selectedAuditPayment ? (
              <div className="p-6 sm:p-8 rounded-3xl border border-white/10 glass-panel space-y-6 animate-in slide-in-from-right-3 duration-300">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div>
                    <span className="text-[8px] font-black uppercase text-cyber-secondary tracking-widest block font-mono">Auditor Workbench</span>
                    <h3 className="text-sm sm:text-base font-bold text-white font-display truncate max-w-[300px]">
                      Verify Upgrade: {selectedAuditPayment.userName}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedAuditPayment(null)}
                    className="text-xs text-gray-400 hover:text-white font-bold"
                  >
                    Close Pane
                  </button>
                </div>

                {/* Audit Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                  
                  {/* Visual Receipt Lightbox */}
                  <div className="space-y-2">
                    <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider">Receipt screenshot</span>
                    <div className="border border-white/5 rounded-2xl bg-black p-2 relative overflow-hidden group">
                      <img
                        src={selectedAuditPayment.screenshotUrl}
                        alt="Audit Proof"
                        className="w-full h-auto rounded-xl object-contain max-h-[220px]"
                      />
                      <a
                        href={selectedAuditPayment.screenshotUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-all text-xs font-bold text-white"
                      >
                        <ExternalLink className="w-4 h-4" /> Open Fullscreen
                      </a>
                    </div>
                  </div>

                  {/* Transaction metadata */}
                  <div className="space-y-4 text-xs font-semibold text-gray-300">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2 leading-relaxed">
                      <p><span className="text-gray-500 uppercase tracking-wider text-[9px] block">Email Address</span> {selectedAuditPayment.userEmail}</p>
                      <p><span className="text-gray-500 uppercase tracking-wider text-[9px] block">Selected Upgrade Plan</span> {selectedAuditPayment.plan}</p>
                      <p><span className="text-gray-500 uppercase tracking-wider text-[9px] block">UPI Reference Hash</span> <span className="font-mono text-cyber-secondary font-bold">{selectedAuditPayment.transactionId}</span></p>
                      <p><span className="text-gray-500 uppercase tracking-wider text-[9px] block">Amount Logged</span> ₹{selectedAuditPayment.amount}</p>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Administrative Audit Comments</label>
                      <textarea
                        rows={3}
                        value={auditFeedbackText}
                        onChange={(e) => setAuditFeedbackText(e.target.value)}
                        placeholder="Write comments for rejection reason or welcome notes..."
                        className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none resize-none"
                      />
                    </div>
                  </div>

                </div>

                {/* Audit Buttons */}
                {selectedAuditPayment.status === "pending" ? (
                  <div className="flex gap-4 pt-4 border-t border-white/5">
                    <button
                      onClick={() => handleAuditPayment("verified")}
                      disabled={auditingPayment}
                      className="flex-1 py-3.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Check className="w-4 h-4" /> Approve & Activate
                    </button>
                    <button
                      onClick={() => handleAuditPayment("rejected")}
                      disabled={auditingPayment}
                      className="flex-1 py-3.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <X className="w-4 h-4" /> Reject Proof
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-white/5 bg-white/5 text-center text-xs text-gray-400 font-bold uppercase tracking-wider">
                    Receipt already audited as: <span className={selectedAuditPayment.status === "verified" ? "text-green-400" : "text-rose-400"}>{selectedAuditPayment.status}</span>
                  </div>
                )}

              </div>
            ) : (
              <div className="p-8 rounded-3xl border border-white/5 bg-white/5 text-center text-xs text-gray-500 font-medium">
                Select a payment proof submission from the queue to audit its transaction and screenshot.
              </div>
            )}
          </div>

        </div>
      )}

      {/* 3. STUDENT DIRECTORY TAB */}
      {activeAdminTab === "users" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <h2 className="text-lg sm:text-xl font-display font-black text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-cyber-secondary" /> Student Accounts Directory
            </h2>
            
            {/* Search Input */}
            <input
              type="text"
              value={userSearchQuery}
              onChange={(e) => setUserSearchQuery(e.target.value)}
              placeholder="Search by student name or email..."
              className="bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-secondary min-w-[240px] transition-colors"
            />
          </div>

          {/* Directory Grid Table */}
          <div className="rounded-3xl border border-white/10 glass-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-semibold text-gray-300">
                <thead className="bg-white/5 text-[9px] font-black uppercase text-gray-400 tracking-widest border-b border-white/5">
                  <tr>
                    <th className="px-6 py-4">Student Details</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <img
                          src={u.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"}
                          alt="Student DP"
                          className="w-9 h-9 rounded-full object-cover border border-white/10"
                        />
                        <div>
                          <h4 className="text-white font-bold text-sm leading-snug">{u.name}</h4>
                          <p className="text-[10px] text-gray-500 font-semibold font-mono">{u.email}</p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        {editingUserRow === u._id ? (
                          <select
                            value={userRowForm.role}
                            onChange={(e) => setUserRowForm({ ...userRowForm, role: e.target.value })}
                            className="bg-cyber-bg border border-white/5 rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="student">student</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span className={`text-[9px] uppercase tracking-wider font-bold ${u.role === "admin" ? "text-cyber-secondary font-black" : "text-gray-400"}`}>{u.role}</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {editingUserRow === u._id ? (
                          <select
                            value={userRowForm.plan}
                            onChange={(e) => setUserRowForm({ ...userRowForm, plan: e.target.value })}
                            className="bg-cyber-bg border border-white/5 rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="Free">Free</option>
                            <option value="Premium">Premium</option>
                            <option value="Pro">Pro</option>
                          </select>
                        ) : (
                          <span className={`text-[10px] font-bold ${
                            u.subscription?.plan === "Pro" ? "text-cyan-400" :
                            u.subscription?.plan === "Premium" ? "text-purple-400" :
                            "text-gray-400"
                          }`}>{u.subscription?.plan || "Free"}</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {editingUserRow === u._id ? (
                          <select
                            value={userRowForm.status}
                            onChange={(e) => setUserRowForm({ ...userRowForm, status: e.target.value })}
                            className="bg-cyber-bg border border-white/5 rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="active">active</option>
                            <option value="expired">expired</option>
                            <option value="pending">pending</option>
                          </select>
                        ) : (
                          <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full ${
                            u.subscription?.status === "active" ? "bg-emerald-500/10 text-emerald-400" :
                            u.subscription?.status === "pending" ? "bg-yellow-500/10 text-yellow-400 animate-pulse" :
                            "bg-red-500/10 text-red-400"
                          }`}>{u.subscription?.status || "active"}</span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-center">
                        {editingUserRow === u._id ? (
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => handleSaveUserRow(u._id)}
                              disabled={savingUserRow}
                              className="px-2 py-1 bg-cyber-primary text-white rounded text-[10px] font-bold"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingUserRow(null)}
                              className="px-2 py-1 bg-white/5 text-gray-300 rounded text-[10px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2 justify-center shrink-0">
                            <button
                              onClick={() => {
                                setEditingUserRow(u._id);
                                setUserRowForm({
                                  plan: u.subscription?.plan || "Free",
                                  status: u.subscription?.status || "active",
                                  role: u.role || "student",
                                });
                              }}
                              className="p-1.5 bg-white/5 text-gray-300 hover:text-cyber-secondary rounded-lg transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. BROADCASTER BOARD (Send Global announcements or Direct Alerts) */}
      {activeAdminTab === "broadcast" && (
        <div className="max-w-xl mx-auto animate-in fade-in duration-300">
          <form onSubmit={handleBroadcastSubmit} className="p-6 sm:p-8 rounded-3xl border border-white/10 glass-panel space-y-6">
            
            <div className="border-b border-white/5 pb-4">
              <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-5 h-5 text-cyber-secondary animate-pulse" /> Notification Broadcaster Board
              </h3>
              <p className="text-[10px] text-gray-400 mt-1">Broadcast system announcements to all users or target a single student.</p>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Target Audience</label>
              <select
                value={broadcastForm.userId}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, userId: e.target.value })}
                className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
              >
                <option value="all">All Registered Students (Global Announcement)</option>
                {usersList.map((u) => (
                  <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Announcement Title</label>
              <input
                type="text"
                required
                value={broadcastForm.title}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                placeholder="e.g. Schedule Update or Live Mentoring Class"
                className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Alert Details Message</label>
              <textarea
                rows={4}
                required
                value={broadcastForm.message}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                placeholder="Type the administrative message to dispatch..."
                className="w-full bg-cyber-bg border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={broadcasting}
              className="w-full py-4 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white shadow-neon-purple hover:scale-[1.01] active:scale-98 transition-all flex items-center justify-center gap-1.5 uppercase tracking-widest"
            >
              {broadcasting ? (
                <div className="w-4 h-4 rounded-full border-2 border-t-white border-white/10 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" /> Dispatch System Alert
                </>
              )}
            </button>

          </form>
        </div>
      )}

      {/* 5. COURSE CATALOG & MODULES BUILDER TAB */}
      {activeAdminTab === "courses" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-300">
          
          {/* Left: Interactive Course Form editor (col-span-7) */}
          <form onSubmit={handleSaveCourse} className="lg:col-span-7 p-6 rounded-3xl border border-white/10 glass-panel space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="w-5 h-5 text-cyber-secondary" /> {editingCourse ? "Modify Course" : "Formulate Course Catalog"}
              </h3>
              {editingCourse && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs text-red-400 hover:underline font-bold"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="Advanced Generative Models"
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Instructor</label>
                <input
                  type="text"
                  required
                  value={courseForm.instructor}
                  onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Description</label>
              <textarea
                required
                rows={3}
                value={courseForm.description}
                onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                placeholder="Comprehensive deep dive into Large Language models..."
                className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Category</label>
                <select
                  value={courseForm.category}
                  onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Deep Learning">Deep Learning</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Prompt Engineering">Prompt Engineering</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Difficulty</label>
                <select
                  value={courseForm.difficulty}
                  onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Pricing ($)</label>
                <input
                  type="number"
                  required
                  value={courseForm.price}
                  onChange={(e) => setCourseForm({ ...courseForm, price: Number(e.target.value) })}
                  className="w-full bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* NESTED MODULES BUILDER */}
            <div className="p-4 rounded-2xl border border-white/5 bg-white/5 space-y-4">
              <h4 className="text-[10px] font-black text-cyber-secondary uppercase tracking-widest font-mono">
                Nested Syllabus Modules Builder
              </h4>

              {courseForm.modules.length > 0 ? (
                <div className="space-y-2 text-xs">
                  {courseForm.modules.map((m, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-cyber-bg/50 border border-white/5 flex items-center justify-between">
                      <span className="font-bold text-gray-200">{m.title} ({m.lessons.length} lessons)</span>
                      <button
                        type="button"
                        onClick={() => setSelectedModIndex(idx)}
                        className={`text-[9px] font-bold px-2.5 py-1 rounded transition-colors ${
                          selectedModIndex === idx ? "bg-cyber-primary text-white" : "bg-white/5 text-gray-400"
                        }`}
                      >
                        Selected for Lessons additions
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-gray-500 italic">No modules added yet. Enter title below to append.</p>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="Module title (e.g. Module 1: CNN Architectures)"
                  className="flex-1 bg-cyber-bg border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddModule}
                  className="px-3.5 bg-cyber-secondary text-cyber-bg rounded-xl text-xs font-bold"
                >
                  Add Module
                </button>
              </div>

              {courseForm.modules.length > 0 && (
                <div className="p-3 bg-black/30 rounded-xl space-y-3.5 border border-white/5">
                  <h5 className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    Add Lesson to selected module: <span className="text-white">{courseForm.modules[selectedModIndex]?.title}</span>
                  </h5>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={lesTitle}
                      onChange={(e) => setLesTitle(e.target.value)}
                      placeholder="Lesson title"
                      className="bg-cyber-bg border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={lesDuration}
                      onChange={(e) => setLesDuration(e.target.value)}
                      placeholder="Duration (e.g. 20 min)"
                      className="bg-cyber-bg border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  
                  <textarea
                    rows={2}
                    value={lesNotes}
                    onChange={(e) => setLesNotes(e.target.value)}
                    placeholder="Lesson notes / markdown guidelines..."
                    className="w-full bg-cyber-bg border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none resize-none"
                  />

                  <button
                    type="button"
                    onClick={handleAddLesson}
                    className="w-full py-2 bg-cyber-primary rounded-lg text-xs font-bold text-white flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Append Lesson
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-xs font-bold text-white hover:scale-[1.02] transition-transform shadow-neon-purple uppercase tracking-widest"
            >
              {submitting ? "Processing Operations..." : editingCourse ? "Apply Course updates" : "Generate Course entry"}
            </button>
          </form>

          {/* Right: Course List Catalog (col-span-5) */}
          <div className="lg:col-span-5 space-y-4 w-full">
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
              <FolderOpen className="w-5 h-5 text-cyber-primary" /> Active course catalog ({courses.length})
            </h3>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {courses.map((c) => (
                <div key={c._id} className="p-4 rounded-2xl border border-white/5 bg-cyber-bg/40 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase text-cyber-secondary tracking-widest font-mono">
                      {c.category}
                    </span>
                    <h4 className="text-xs font-bold text-white leading-normal truncate">{c.title}</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">{c.duration} -- {c.instructor}</p>
                  </div>
                  
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => handleEditSelect(c)}
                      className="p-2 bg-white/5 text-gray-300 hover:text-cyber-secondary rounded-lg hover:bg-white/10 transition-all"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(c._id)}
                      className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 6. SUPPORT & DOUBT RESOLVER TAB */}
      {activeAdminTab === "support" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-300">
          
          {/* Left: Doubts Thread Queue (col-span-5) */}
          <div className="lg:col-span-5 p-6 rounded-3xl border border-white/10 glass-panel space-y-4 w-full">
            <h3 className="text-sm sm:text-base font-bold text-white font-display uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-cyber-secondary animate-pulse" /> Doubts Support Queue
            </h3>

            {tickets.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-8">No doubt threads logged in database.</p>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {tickets.map((t) => (
                  <button
                    key={t._id}
                    onClick={() => {
                      setSelectedTicket(t);
                      setAdminReplyText("");
                    }}
                    className={`w-full text-left p-4 rounded-xl border text-xs flex flex-col gap-1.5 transition-all ${
                      selectedTicket?._id === t._id 
                        ? "bg-white/5 border-cyber-primary shadow-neon-purple"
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
                      <span className="text-[9px] text-gray-500 font-semibold font-mono">{new Date(t.updatedAt).toLocaleDateString()}</span>
                    </div>

                    <div>
                      <h4 className="text-white font-bold leading-snug">{t.title}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">By: {t.userName} ({t.userEmail})</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Active doubts chat interface (col-span-7) */}
          <div className="lg:col-span-7">
            {selectedTicket ? (
              <div className="p-6 rounded-3xl border border-cyber-primary/20 bg-cyber-primary/5 space-y-4 animate-in slide-in-from-bottom-3 duration-300">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div>
                    <span className="text-[8px] font-black uppercase text-cyber-secondary font-mono tracking-widest block">Instructor Desk</span>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display truncate max-w-[200px]">
                      {selectedTicket.title}
                    </h4>
                  </div>
                  
                  <div className="flex gap-2">
                    {selectedTicket.status !== "resolved" && (
                      <button
                        onClick={() => handleResolveTicket(selectedTicket._id)}
                        className="px-2.5 py-1 bg-green-500 hover:bg-green-600 rounded text-[9px] font-bold text-white uppercase"
                      >
                        Mark Resolved
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedTicket(null)}
                      className="text-xs text-gray-400 hover:text-white font-bold"
                    >
                      Hide Chat
                    </button>
                  </div>
                </div>

                {/* Chat messages tree */}
                <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1 text-xs">
                  {selectedTicket.messages?.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex flex-col ${msg.sender === "admin" ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`p-3 rounded-2xl max-w-[85%] leading-relaxed font-medium ${
                          msg.sender === "admin"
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
                  <form onSubmit={handleReplyTicket} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      placeholder="Type official instructor reply..."
                      className="flex-1 bg-cyber-bg border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyber-primary"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-cyber-primary rounded-xl text-xs font-bold text-white hover:scale-102 transition-transform shrink-0"
                    >
                      Reply
                    </button>
                  </form>
                ) : (
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-center text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4 text-green-400" />
                    <span>Doubt thread closed. Question marked resolved.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 rounded-3xl border border-white/5 bg-white/5 text-center text-xs text-gray-500 font-medium">
                Select a doubt support ticket thread from the queue to resolve inquiries.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
