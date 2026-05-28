import crypto from "crypto";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const dbFilePath = path.join(process.cwd(), "data", "db.json");

const saveToDisk = () => {
  try {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbFilePath, JSON.stringify(global.mockDb, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to save mockDb to disk:", err);
  }
};

const loadFromDisk = () => {
  try {
    if (fs.existsSync(dbFilePath)) {
      const fileData = fs.readFileSync(dbFilePath, "utf8");
      const parsed = JSON.parse(fileData);
      if (parsed && typeof parsed === "object" && parsed.users && parsed.courses) {
        // Migration trigger: Re-seed database if mock courses catalog is extended or outdated
        if (parsed.courses.length < 8) {
          return null;
        }
        // Convert date strings back to Date objects where needed
        if (Array.isArray(parsed.users)) {
          parsed.users.forEach((u) => {
            if (u.subscription) {
              if (u.subscription.startDate) u.subscription.startDate = new Date(u.subscription.startDate);
              if (u.subscription.expiresAt) u.subscription.expiresAt = new Date(u.subscription.expiresAt);
            }
            if (u.otpExpires) u.otpExpires = new Date(u.otpExpires);
            if (u.createdAt) u.createdAt = new Date(u.createdAt);
            if (u.updatedAt) u.updatedAt = new Date(u.updatedAt);
            if (Array.isArray(u.certificates)) {
              u.certificates.forEach((c) => {
                if (c.issueDate) c.issueDate = new Date(c.issueDate);
              });
            }
          });
        }
        if (Array.isArray(parsed.payments)) {
          parsed.payments.forEach((p) => {
            if (p.createdAt) p.createdAt = new Date(p.createdAt);
            if (p.verifiedAt) p.verifiedAt = new Date(p.verifiedAt);
          });
        }
        if (Array.isArray(parsed.tickets)) {
          parsed.tickets.forEach((t) => {
            if (t.createdAt) t.createdAt = new Date(t.createdAt);
            if (t.updatedAt) t.updatedAt = new Date(t.updatedAt);
            if (Array.isArray(t.messages)) {
              t.messages.forEach((m) => {
                if (m.timestamp) m.timestamp = new Date(m.timestamp);
              });
            }
          });
        }
        if (Array.isArray(parsed.notifications)) {
          parsed.notifications.forEach((n) => {
            if (n.createdAt) n.createdAt = new Date(n.createdAt);
          });
        }
        if (!parsed.pendingStaffSignups) {
          parsed.pendingStaffSignups = {};
        }
        if (!parsed.attendance || parsed.attendance.length === 0) {
          parsed.attendance = [
            {
              _id: "attendance_seed_1",
              userId: "user_student_seeded",
              courseId: "course_1_intro_to_ai",
              date: new Date("2026-05-24T10:00:00.000Z"),
              status: "Present",
              loggedBy: "user_teacher_seeded",
              createdAt: new Date(),
            },
            {
              _id: "attendance_seed_2",
              userId: "user_student_seeded",
              courseId: "course_1_intro_to_ai",
              date: new Date("2026-05-25T10:00:00.000Z"),
              status: "Present",
              loggedBy: "user_teacher_seeded",
              createdAt: new Date(),
            },
            {
              _id: "attendance_seed_3",
              userId: "user_student_seeded",
              courseId: "course_1_intro_to_ai",
              date: new Date("2026-05-26T10:00:00.000Z"),
              status: "Present",
              loggedBy: "user_teacher_seeded",
              createdAt: new Date(),
            }
          ];
        } else {
          parsed.attendance.forEach((a) => {
            if (a.date) a.date = new Date(a.date);
            if (a.createdAt) a.createdAt = new Date(a.createdAt);
          });
        }

        if (!parsed.marks || parsed.marks.length === 0) {
          parsed.marks = [
            {
              _id: "mark_seed_1",
              userId: "user_student_seeded",
              courseId: "course_1_intro_to_ai",
              subject: "Prompt Optimization Assignment",
              marksObtained: 92,
              maxMarks: 100,
              feedback: "Outstanding application of few-shot parameters and zero-shot optimization patterns!",
              gradedBy: "user_teacher_seeded",
              createdAt: new Date("2026-05-24T12:00:00.000Z"),
            },
            {
              _id: "mark_seed_2",
              userId: "user_student_seeded",
              courseId: "course_1_intro_to_ai",
              subject: "Neural Net Foundations Quiz",
              marksObtained: 85,
              maxMarks: 100,
              feedback: "Excellent mathematical derivatives on the backpropagation calculations.",
              gradedBy: "user_teacher_seeded",
              createdAt: new Date("2026-05-25T14:30:00.000Z"),
            }
          ];
        } else {
          parsed.marks.forEach((m) => {
            if (m.createdAt) m.createdAt = new Date(m.createdAt);
          });
        }
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to load mockDb from disk:", err);
  }
  return null;
};

let mockDb = global.mockDb;

if (!mockDb) {
  const loaded = loadFromDisk();
  if (loaded) {
    global.mockDb = loaded;
    mockDb = global.mockDb;
  } else {
  const mockCourses = [
    {
      _id: "course_1_intro_to_ai",
      title: "Introduction to Artificial Intelligence",
      slug: "intro-to-ai",
      description: "Delve into the foundational mechanics of Artificial Intelligence. Understand heuristic search, expert systems, basic neural network components, and explore the history of cognitive models from Turing to Modern Transformers.",
      category: "Artificial Intelligence",
      difficulty: "beginner",
      duration: "8 hours",
      instructor: "Hayat Ali",
      price: 0,
      thumbnail: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      resources: [
        { name: "Syllabus Overview PDF", url: "#" },
        { name: "AI Cheat Sheet MD", url: "#" },
      ],
      modules: [
        {
          title: "Module 1: The Foundations of Cognition",
          lessons: [
            {
              title: "What is Artificial Intelligence?",
              duration: "15 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### What is AI?\nArtificial Intelligence (AI) refers to the simulation of human intelligence in machines that are programmed to think like humans and mimic their actions.\n\nKey Concepts:\n- Rational agents\n- Heuristics vs algorithms\n- Turing test",
            },
            {
              title: "Heuristic Search & Search Trees",
              duration: "25 min",
              videoUrl: "https://www.w3schools.com/html/movie.mp4",
              notes: "### Search Trees\nIn search algorithms, states are expanded in a tree fashion. DFS, BFS, and A* are classic heuristic searches.",
            },
          ],
        },
        {
          title: "Module 2: Machine Learning vs Deep Learning",
          lessons: [
            {
              title: "Statistical Regression Models",
              duration: "20 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### Regression Basics\nUnderstanding linear and logistic regression forms the bedrock of parametric learning models.",
            },
          ],
        },
      ],
    },
    {
      _id: "course_2_advanced_dl",
      title: "Advanced Deep Learning & Neural Networks",
      slug: "advanced-deep-learning",
      description: "Deep dive into artificial neural networks. Learn Backpropagation, Convolutional Networks (CNNs), Recurrent Networks (RNNs) for sequential analysis, and build a transformer model from scratch in PyTorch.",
      category: "Deep Learning",
      difficulty: "advanced",
      duration: "18 hours",
      instructor: "Prof. Silas Vance",
      price: 2999,
      thumbnail: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/movie.mp4",
      resources: [
        { name: "Neural Network Math Foundations", url: "#" },
        { name: "PyTorch Jupyter Notebook", url: "#" },
      ],
      modules: [
        {
          title: "Module 1: Backpropagation Mechanics",
          lessons: [
            {
              title: "Gradient Descent and Backprop Math",
              duration: "45 min",
              videoUrl: "https://www.w3schools.com/html/movie.mp4",
              notes: "### Mathematical Derivation of Backprop\nWe take partial derivatives of the loss function with respect to weights using the Chain Rule.\n\n$$\\frac{\\partial L}{\\partial W} = \\frac{\\partial L}{\\partial a} \\cdot \\frac{\\partial a}{\\partial z} \\cdot \\frac{\\partial z}{\\partial W}$$",
            },
          ],
        },
        {
          title: "Module 2: Modern Transformer Networks",
          lessons: [
            {
              title: "Self-Attention Mechanism Demystified",
              duration: "35 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### Self-Attention\nTransformers use Query, Key, and Value matrices to scale relationship computations:\n\n$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$",
            },
          ],
        },
      ],
    },
    {
      _id: "course_3_nextjs_fullstack",
      title: "Full-Stack Web Development with Next.js",
      slug: "nextjs-fullstack",
      description: "Master React, Server Components, API routes, layout middleware, Tailwind CSS utility designs, and database integrations. Build state-of-the-art interactive SaaS portals that operate at production scale.",
      category: "Web Development",
      difficulty: "intermediate",
      duration: "14 hours",
      instructor: "Alex Dev",
      price: 5999,
      thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      resources: [{ name: "Next.js Folder Starter Boilerplate", url: "#" }],
      modules: [
        {
          title: "Module 1: Server and Client Component Splits",
          lessons: [
            {
              title: "Understanding Server Components in App Router",
              duration: "20 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### React Server Components (RSC)\nBy default, components in Next.js App Router are Server Components. They load faster, reduce client bundle sizes, and can fetch data directly from databases.",
            },
          ],
        },
      ],
    },
    {
      _id: "course_4_prompt_eng",
      title: "Masterclass in Prompt Engineering & AI Agents",
      slug: "prompt-eng-masterclass",
      description: "Learn systematic prompt engineering methodologies. Master Zero-shot, Few-shot, Chain-of-Thought prompts, XML structuring, jailbreak defenses, and build multi-agent autonomous teams with CrewAI and AutoGen.",
      category: "Prompt Engineering",
      difficulty: "beginner",
      duration: "6 hours",
      instructor: "Hayat Ali",
      price: 1499,
      thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/movie.mp4",
      resources: [{ name: "System Prompts and Defenses Guide", url: "#" }],
      modules: [
        {
          title: "Module 1: Systematic Prompts & Few-Shot Calculations",
          lessons: [
            {
              title: "Zero-Shot vs Few-Shot Prompt syntax",
              duration: "15 min",
              videoUrl: "https://www.w3schools.com/html/movie.mp4",
              notes: "### Few-Shot Prompting\nProvide high-quality input-output demonstrations to steer the model's response format and cognitive style.",
            },
            {
              title: "Implementing Chain-of-Thought (CoT)",
              duration: "20 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### Chain-of-Thought (CoT)\nForce LLMs to output step-by-step reasoning tokens before reaching the final answer. Extremely effective for logic/math operations.",
            },
          ],
        },
      ],
    },
    {
      _id: "course_5_langchain",
      title: "LLM Orchestration with LangChain & LlamaIndex",
      slug: "llm-orchestration-langchain",
      description: "Master Retrieval-Augmented Generation (RAG). Create custom cognitive pipelines, connect vector databases (Pinecone, Chroma), set up semantic routers, and implement complex agent architectures with memory loops.",
      category: "Artificial Intelligence",
      difficulty: "intermediate",
      duration: "12 hours",
      instructor: "Hayat Ali",
      price: 3499,
      thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/movie.mp4",
      resources: [{ name: "LangChain Complete Notebooks", url: "#" }],
      modules: [
        {
          title: "Module 1: Vector Space & Embeddings",
          lessons: [
            {
              title: "What are Vector Embeddings?",
              duration: "25 min",
              videoUrl: "https://www.w3schools.com/html/movie.mp4",
              notes: "### Vectors & Similarity\nConvert high-dimensional semantic relationships into numerical vectors and query them using Cosine Similarity.",
            },
          ],
        },
      ],
    },
    {
      _id: "course_6_python_ai",
      title: "Python & NumPy Foundations for AI Engineers",
      slug: "python-numpy-foundations-ai",
      description: "Acquire the core mathematics and Python syntax required for deep learning. Build custom array manipulations, handle tensors, linear algebra math, and master Pandas data filtering.",
      category: "Artificial Intelligence",
      difficulty: "beginner",
      duration: "10 hours",
      instructor: "Prof. Silas Vance",
      price: 1999,
      thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      resources: [{ name: "Matrix Algebra Workbook", url: "#" }],
      modules: [
        {
          title: "Module 1: Matrix Mathematics & Arrays",
          lessons: [
            {
              title: "Vector Dot Products in NumPy",
              duration: "20 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### Matrix Multiplications\nUnderstand the computational rules for dimensions matching and matrix dots in NumPy: `np.dot(A, B)`.",
            },
          ],
        },
      ],
    },
    {
      _id: "course_7_computer_vision",
      title: "Computer Vision & Stable Diffusion Models",
      slug: "computer-vision-stable-diffusion",
      description: "Dive into generative image AI. Build deep Convolutional Neural Networks, understand Object Detection, explore GANs, and implement latent stable diffusion pipelines for custom image generation.",
      category: "Deep Learning",
      difficulty: "advanced",
      duration: "16 hours",
      instructor: "Prof. Silas Vance",
      price: 4599,
      thumbnail: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/movie.mp4",
      resources: [{ name: "Stable Diffusion Weights Notebook", url: "#" }],
      modules: [
        {
          title: "Module 1: Latent Diffusion Operations",
          lessons: [
            {
              title: "Latent Spaces and Denoising",
              duration: "30 min",
              videoUrl: "https://www.w3schools.com/html/movie.mp4",
              notes: "### Generative Denoising\nGenerative Diffusion works by adding random Gaussian noise to images and training U-Net structures to incrementally denoise the pixels back into rich visuals.",
            },
          ],
        },
      ],
    },
    {
      _id: "course_8_ai_saas",
      title: "Building Scalable AI-SaaS Applications",
      slug: "scalable-ai-saas-apps",
      description: "Construct a real-world enterprise SaaS using Next.js. Implement API usage limits, Stripe/UPI gateways, dynamic OpenAI token billing pipelines, and visual telemetry dashboards.",
      category: "Web Development",
      difficulty: "advanced",
      duration: "20 hours",
      instructor: "Alex Dev",
      price: 5999,
      thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      resources: [{ name: "Production SaaS Starter Templates", url: "#" }],
      modules: [
        {
          title: "Module 1: Rate Limiting & User Billing Caps",
          lessons: [
            {
              title: "Dynamic Token Limits & API Gates",
              duration: "25 min",
              videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
              notes: "### Enterprise SaaS API Limits\nImplement robust Redis token-bucket rate limits or custom Mongo cap collections to prevent API resource abuse.",
            },
          ],
        },
      ],
    },
  ];

  // Dynamic Salting on boot to guarantee perfect matching
  const salt = bcrypt.genSaltSync(10);
  const studentHashedPassword = bcrypt.hashSync("password123", salt);
  const teacherHashedPassword = bcrypt.hashSync("password123", salt);
  const adminHashedPassword = bcrypt.hashSync("Hayat@1234Ali", salt);

  const mockUsers = [
    {
      _id: "user_student_seeded",
      name: "Seeded Student",
      email: "student@ai.com",
      password: studentHashedPassword,
      role: "student",
      bio: "Active learner mastering AI capabilities and modern Next.js development.",
      profileImage: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
      enrolledCourses: ["course_1_intro_to_ai"],
      savedCourses: [],
      certificates: [],
      isVerified: true,
      subscription: {
        plan: "Free",
        status: "active",
        startDate: new Date(),
      },
      earnings: {
        total: 0,
        teacherShare: 0,
        ownerShare: 0,
      },
    },
    {
      _id: "user_teacher_seeded",
      name: "Seeded Teacher",
      email: "teacher@ai.com",
      password: teacherHashedPassword,
      role: "teacher",
      bio: "Nexus senior instruction faculty member.",
      profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
      enrolledCourses: [],
      savedCourses: [],
      certificates: [],
      isVerified: true,
      subscription: {
        plan: "Pro",
        status: "active",
        startDate: new Date(),
      },
      earnings: {
        total: 0,
        teacherShare: 0,
        ownerShare: 0,
      },
    },
    {
      _id: "user_admin_hayat",
      name: "Hayat Ali",
      email: "hayatali123786@gmail.com",
      password: adminHashedPassword,
      role: "admin",
      bio: "Head of AI Curriculums and chief systems director.",
      profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
      enrolledCourses: [],
      savedCourses: [],
      certificates: [],
      isVerified: true,
      subscription: {
        plan: "Pro",
        status: "active",
        startDate: new Date(),
      },
      earnings: {
        total: 0,
        teacherShare: 0,
        ownerShare: 0,
      },
      adminSecurity: {
        dob: new Date("1995-05-15"),
        aadhaarLast4: "1234",
      },
    },
  ];

  const mockEnrollments = [];
  const mockTickets = [];

  global.mockDb = {
    courses: mockCourses,
    users: mockUsers,
    enrollments: mockEnrollments,
    tickets: mockTickets,
    payments: [],
    notifications: [],
    attendance: [],
    marks: [],
    otps: {}, // Email verification codes map
    tempUsers: {}, // Temporary unverified user objects
    pendingStaffSignups: {}, // Pending teacher/admin registrations
  };
  mockDb = global.mockDb;
  saveToDisk();
  }
}

export const getMockCourses = () => mockDb.courses;

export const addMockCourse = (courseData) => {
  const newCourse = {
    _id: `course_${Date.now()}`,
    slug: courseData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    ...courseData,
  };
  mockDb.courses.unshift(newCourse);
  saveToDisk();
  return newCourse;
};

export const updateMockCourse = (id, updateData) => {
  const idx = mockDb.courses.findIndex((c) => c._id === id);
  if (idx !== -1) {
    mockDb.courses[idx] = { ...mockDb.courses[idx], ...updateData };
    saveToDisk();
    return mockDb.courses[idx];
  }
  return null;
};

export const deleteMockCourse = (id) => {
  const idx = mockDb.courses.findIndex((c) => c._id === id);
  if (idx !== -1) {
    mockDb.courses.splice(idx, 1);
    saveToDisk();
    return true;
  }
  return false;
};

export const getMockUsers = () => mockDb.users;

export const getMockUserByEmail = (email) => mockDb.users.find((u) => u.email === email);

export const getMockUserById = (id) => mockDb.users.find((u) => u._id === id);

export const addMockUser = (userData) => {
  const newUser = {
    _id: `user_${Date.now()}`,
    bio: userData.bio || "Nexus student member.",
    profileImage: userData.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100",
    enrolledCourses: [],
    savedCourses: [],
    certificates: [],
    isVerified: userData.isVerified || false,
    ...userData,
  };
  mockDb.users.push(newUser);
  saveToDisk();
  return newUser;
};

// Profile settings update hook
export const updateMockUserProfile = (userId, updateFields) => {
  const user = getMockUserById(userId);
  if (user) {
    if (updateFields.name) user.name = updateFields.name;
    if (updateFields.bio !== undefined) user.bio = updateFields.bio;
    if (updateFields.profileImage) user.profileImage = updateFields.profileImage;
    saveToDisk();
    return user;
  }
  return null;
};

export const saveMockOtp = (email, otp, tempUserData) => {
  const expires = Date.now() + 5 * 60 * 1000; // 5 minutes expiry
  mockDb.otps[email] = { otp, expires };
  mockDb.tempUsers[email] = tempUserData;
  saveToDisk();
};

export const verifyMockOtp = (email, otp) => {
  const record = mockDb.otps[email];
  if (!record) return { success: false, message: "No verification request registered." };
  if (Date.now() > record.expires) {
    delete mockDb.otps[email];
    delete mockDb.tempUsers[email];
    saveToDisk();
    return { success: false, message: "OTP has expired. Please sign up again." };
  }
  if (record.otp !== otp) {
    return { success: false, message: "Invalid OTP code." };
  }

  // OTP is verified. Retrieve temp user and activate
  const tempUser = mockDb.tempUsers[email];
  delete mockDb.otps[email];
  delete mockDb.tempUsers[email];

  if (!tempUser) {
    saveToDisk();
    return { success: false, message: "User session expired." };
  }
  
  const activatedUser = addMockUser({
    ...tempUser,
    isVerified: true,
  });

  return { success: true, user: activatedUser };
};

export const countVerifiedMockAdmins = () =>
  mockDb.users.filter((u) => u.role === "admin" && u.isVerified).length;

export const createMockPendingStaffSignup = (payload) => {
  const id = `staff_signup_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  mockDb.pendingStaffSignups[id] = payload;
  saveToDisk();
  return { id, ...payload };
};

export const getMockPendingStaffSignup = (id) => mockDb.pendingStaffSignups[id];

export const deleteMockPendingStaffSignup = (id) => {
  delete mockDb.pendingStaffSignups[id];
  saveToDisk();
};

export const getMockEnrollment = (userId, courseId) => 
  mockDb.enrollments.find((e) => e.userId === userId && e.courseId === courseId);

export const addMockEnrollment = (userId, courseId) => {
  let enrollment = getMockEnrollment(userId, courseId);
  if (enrollment) return enrollment;

  enrollment = {
    _id: `enroll_${Date.now()}`,
    userId,
    courseId,
    completedLessons: [],
    status: "active",
    certificateIssued: false,
  };
  mockDb.enrollments.push(enrollment);

  // Update user profile record
  const u = getMockUserById(userId);
  if (u && !u.enrolledCourses.includes(courseId)) {
    u.enrolledCourses.push(courseId);
  }

  saveToDisk();
  return enrollment;
};

export const completeMockLesson = (userId, courseId, lessonTitle) => {
  const enrollment = getMockEnrollment(userId, courseId);
  if (!enrollment) return null;

  if (!enrollment.completedLessons.includes(lessonTitle)) {
    enrollment.completedLessons.push(lessonTitle);
  }

  // Check if fully completed
  const course = mockDb.courses.find((c) => c._id === courseId);
  let totalLessons = 0;
  course?.modules.forEach((m) => {
    totalLessons += m.lessons.length;
  });

  let certIssued = false;
  let certificate = null;

  if (enrollment.completedLessons.length >= totalLessons && enrollment.status !== "completed") {
    enrollment.status = "completed";
    if (!enrollment.certificateIssued) {
      enrollment.certificateIssued = true;
      certIssued = true;
      
      const certificateHash = crypto.randomBytes(8).toString("hex").toUpperCase();
      certificate = {
        courseId,
        courseTitle: course.title,
        issueDate: new Date(),
        hash: `CERT-AI-${certificateHash}`,
      };

      const u = getMockUserById(userId);
      if (u) {
        u.certificates.push(certificate);
      }
    }
  }

  saveToDisk();
  return { enrollment, certIssued, certificate };
};

export const getMockTickets = (userId, role) => {
  if (role === "admin") {
    return mockDb.tickets;
  }
  return mockDb.tickets.filter((t) => t.userId === userId);
};

export const addMockTicket = (userId, userName, userEmail, title, description) => {
  const newTicket = {
    _id: `ticket_${Date.now()}`,
    userId,
    userName,
    userEmail,
    title,
    description,
    status: "open",
    messages: [
      {
        _id: `msg_${Date.now()}`,
        sender: "student",
        senderName: userName,
        message: description || `Ticket opened regarding: ${title}`,
        timestamp: new Date(),
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  mockDb.tickets.unshift(newTicket);
  saveToDisk();
  return newTicket;
};

export const replyMockTicket = (ticketId, senderId, senderName, senderRole, message) => {
  const ticket = mockDb.tickets.find((t) => t._id === ticketId);
  if (!ticket) return null;

  ticket.messages.push({
    _id: `msg_${Date.now()}`,
    sender: senderRole === "admin" ? "admin" : "student",
    senderName,
    message,
    timestamp: new Date(),
  });

  ticket.status = senderRole === "admin" ? "in-progress" : "open";
  ticket.updatedAt = new Date();
  saveToDisk();
  return ticket;
};

export const resolveMockTicket = (ticketId) => {
  const ticket = mockDb.tickets.find((t) => t._id === ticketId);
  if (ticket) {
    ticket.status = "resolved";
    ticket.updatedAt = new Date();
    saveToDisk();
  }
  return ticket;
};

// Payments mock helpers
export const getMockPayments = () => mockDb.payments;

export const addMockPayment = (paymentData) => {
  const newPayment = {
    _id: `payment_${Date.now()}`,
    status: "pending",
    feedback: "",
    createdAt: new Date(),
    ...paymentData,
  };
  mockDb.payments.unshift(newPayment);
  saveToDisk();
  return newPayment;
};

export const updateMockPaymentStatus = (paymentId, status, feedback) => {
  const payment = mockDb.payments.find((p) => p._id === paymentId);
  if (!payment) return null;

  payment.status = status;
  payment.feedback = feedback;
  payment.verifiedAt = new Date();

  // If verified, automatically update user's subscription
  if (status === "verified") {
    const user = getMockUserById(payment.userId);
    if (user) {
      user.subscription = {
        plan: payment.plan,
        status: "active",
        startDate: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      };
      
      // Auto-enroll user in advanced courses when they buy!
      if (payment.plan === "Premium" || payment.plan === "Pro") {
        if (!user.enrolledCourses.includes("course_2_advanced_dl")) {
          user.enrolledCourses.push("course_2_advanced_dl");
          mockDb.enrollments.push({
            _id: `enroll_${Date.now()}_dl`,
            userId: user._id,
            courseId: "course_2_advanced_dl",
            completedLessons: [],
            status: "active",
            certificateIssued: false,
          });
        }
      }
      if (payment.plan === "Pro") {
        if (!user.enrolledCourses.includes("course_3_nextjs_fullstack")) {
          user.enrolledCourses.push("course_3_nextjs_fullstack");
          mockDb.enrollments.push({
            _id: `enroll_${Date.now()}_next`,
            userId: user._id,
            courseId: "course_3_nextjs_fullstack",
            completedLessons: [],
            status: "active",
            certificateIssued: false,
          });
        }
      }
    }

    // 10/90 Revenue Split
    const amount = Number(payment.amount) || 0;
    const teachers = mockDb.users.filter((u) => u.role === "teacher");
    const owner = mockDb.users.find((u) => u.email === "hayatali123786@gmail.com");

    if (teachers.length > 0) {
      const teacherShare = amount * 0.9;
      const ownerShare = amount * 0.1;

      // Credit first teacher
      const primaryTeacher = teachers[0];
      if (!primaryTeacher.earnings) {
        primaryTeacher.earnings = { total: 0, teacherShare: 0, ownerShare: 0 };
      }
      primaryTeacher.earnings.total += teacherShare;
      primaryTeacher.earnings.teacherShare += teacherShare;

      // Credit owner
      if (owner) {
        if (!owner.earnings) {
          owner.earnings = { total: 0, teacherShare: 0, ownerShare: 0 };
        }
        owner.earnings.total += ownerShare;
        owner.earnings.ownerShare += ownerShare;
      }
    } else {
      // If no teachers, all goes to owner
      if (owner) {
        if (!owner.earnings) {
          owner.earnings = { total: 0, teacherShare: 0, ownerShare: 0 };
        }
        owner.earnings.total += amount;
        owner.earnings.ownerShare += amount;
      }
    }
  } else if (status === "rejected") {
    const user = getMockUserById(payment.userId);
    if (user && user.subscription && user.subscription.plan === payment.plan) {
      user.subscription.status = "expired";
    }
  }

  saveToDisk();
  return payment;
};

// Notifications mock helpers
export const getMockNotifications = (userId) => {
  return mockDb.notifications.filter(
    (n) => n.userId === userId || n.userId === null
  );
};

export const addMockNotification = (userId, title, message) => {
  const newNotify = {
    _id: `notify_${Date.now()}`,
    userId,
    title,
    message,
    read: false,
    readBy: [],
    createdAt: new Date(),
  };
  mockDb.notifications.unshift(newNotify);
  saveToDisk();
  return newNotify;
};

export const markMockNotificationRead = (notificationId, userId) => {
  const notify = mockDb.notifications.find((n) => n._id === notificationId);
  if (!notify) return null;

  if (notify.userId === null) {
    if (!notify.readBy.includes(userId)) {
      notify.readBy.push(userId);
    }
  } else {
    notify.read = true;
  }
  saveToDisk();
  return notify;
};

// User management mock helpers
export const updateMockUserSubscriptionDirect = (userId, plan, status, expiresAt) => {
  const user = getMockUserById(userId);
  if (!user) return null;

  user.subscription = {
    plan,
    status,
    startDate: user.subscription?.startDate || new Date(),
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  };
  saveToDisk();
  return user;
};

export const deleteMockUser = (userId) => {
  const idx = mockDb.users.findIndex((u) => u._id === userId);
  if (idx !== -1) {
    mockDb.users.splice(idx, 1);
    saveToDisk();
    return true;
  }
  return false;
};

export const updateMockUserPassword = (email, hashedPassword) => {
  const user = getMockUserByEmail(email);
  if (user) {
    user.password = hashedPassword;
    saveToDisk();
    return true;
  }
  return false;
};

export const getMockAttendance = (userId, courseId) => {
  let list = mockDb.attendance || [];
  if (userId) list = list.filter((a) => a.userId === userId);
  if (courseId) list = list.filter((a) => a.courseId === courseId);
  return list;
};

export const addMockAttendance = (attendanceData) => {
  if (!mockDb.attendance) mockDb.attendance = [];
  const newRecord = {
    _id: `attendance_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    userId: attendanceData.userId,
    courseId: attendanceData.courseId,
    date: new Date(attendanceData.date),
    status: attendanceData.status || "Present",
    loggedBy: attendanceData.loggedBy,
    createdAt: new Date(),
  };
  
  // Prevent duplicate attendance for the same student, course, and date (same day)
  const incomingDate = new Date(attendanceData.date).toDateString();
  const duplicateIdx = mockDb.attendance.findIndex(
    (a) =>
      a.userId === attendanceData.userId &&
      a.courseId === attendanceData.courseId &&
      new Date(a.date).toDateString() === incomingDate
  );
  
  if (duplicateIdx !== -1) {
    mockDb.attendance[duplicateIdx].status = attendanceData.status;
    mockDb.attendance[duplicateIdx].loggedBy = attendanceData.loggedBy;
    mockDb.attendance[duplicateIdx].updatedAt = new Date();
  } else {
    mockDb.attendance.push(newRecord);
  }
  
  saveToDisk();
  return newRecord;
};

export const getMockMarks = (userId, courseId) => {
  let list = mockDb.marks || [];
  if (userId) list = list.filter((m) => m.userId === userId);
  if (courseId) list = list.filter((m) => m.courseId === courseId);
  return list;
};

export const addMockMark = (markData) => {
  if (!mockDb.marks) mockDb.marks = [];
  const newRecord = {
    _id: `mark_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    userId: markData.userId,
    courseId: markData.courseId,
    subject: markData.subject,
    marksObtained: Number(markData.marksObtained),
    maxMarks: Number(markData.maxMarks),
    feedback: markData.feedback || "",
    gradedBy: markData.gradedBy,
    createdAt: new Date(),
  };
  mockDb.marks.push(newRecord);
  saveToDisk();
  return newRecord;
};

export const updateMockMark = (id, markData) => {
  if (!mockDb.marks) mockDb.marks = [];
  const idx = mockDb.marks.findIndex((m) => m._id === id);
  if (idx !== -1) {
    mockDb.marks[idx] = {
      ...mockDb.marks[idx],
      subject: markData.subject || mockDb.marks[idx].subject,
      marksObtained: markData.marksObtained !== undefined ? Number(markData.marksObtained) : mockDb.marks[idx].marksObtained,
      maxMarks: markData.maxMarks !== undefined ? Number(markData.maxMarks) : mockDb.marks[idx].maxMarks,
      feedback: markData.feedback !== undefined ? markData.feedback : mockDb.marks[idx].feedback,
      updatedAt: new Date(),
    };
    saveToDisk();
    return mockDb.marks[idx];
  }
  return null;
};

export const deleteMockMark = (id) => {
  if (!mockDb.marks) mockDb.marks = [];
  const idx = mockDb.marks.findIndex((m) => m._id === id);
  if (idx !== -1) {
    mockDb.marks.splice(idx, 1);
    saveToDisk();
    return true;
  }
  return false;
};

export const getMockTrendingModels = () => {
  if (!mockDb.trendingModels || mockDb.trendingModels.length === 0) {
    mockDb.trendingModels = [
      {
        _id: "model_1_mythos",
        name: "Claude Mythos Preview",
        developer: "Anthropic",
        type: "Advanced Reasoning & Cyber Defense",
        status: "🔥 SOTA Reasoning",
        statusColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
        description: "Anthropic's highly powerful preview model under Project Glasswing. Exceptionally capable in long-horizon reasoning, zero-day threat analysis, and advanced network cyber defense.",
        capabilities: ["Glasswing Restricted", "Advanced Threat Analysis", "Zero-day Discovery", "Long-horizon Reasoning"],
        benchmark: "Project Glasswing Elite",
        gradient: "from-amber-600 via-yellow-500 to-orange-500",
        glowColor: "rgba(245,158,11,0.15)",
        accentColor: "text-amber-400",
        borderColor: "border-amber-500/20",
        bgColor: "bg-amber-500/5",
        logoColor: "text-white",
        badgeGradient: "from-orange-600 to-amber-500",
        releaseDate: "May 2026",
        trending: 99,
      },
      {
        _id: "model_2_gemini35",
        name: "Gemini 3.5 Pro",
        developer: "Google DeepMind",
        type: "Reasoning Multimodal LLM",
        status: "⚡ Top Rated",
        statusColor: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
        description: "Google's latest 3.5 reasoning model with breakthrough thinking capabilities. Features an optimized 1M token context window, native parallel agentic execution, and multimodal audio/video processing.",
        capabilities: ["1M Token Context", "Parallel Agent Execution", "Native Multimodal Sync", "Deep Think mode"],
        benchmark: "May 2026 Release SOTA",
        gradient: "from-blue-600 via-indigo-500 to-cyan-400",
        glowColor: "rgba(6,182,212,0.15)",
        accentColor: "text-cyan-400",
        borderColor: "border-cyan-500/20",
        bgColor: "bg-cyan-500/5",
        logoColor: "text-white",
        badgeGradient: "from-blue-600 to-cyan-500",
        releaseDate: "May 2026",
        trending: 98,
      },
      {
        _id: "model_3_gpt55",
        name: "GPT-5.5 Omni",
        developer: "OpenAI",
        type: "End-to-End Multimodal",
        status: "🚀 Flagship",
        statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        description: "OpenAI's state-of-the-art flagship reasoning model with unified neural stream inputs. Translates speech and vision natively with ultra-low latency, emotional awareness, and high-fidelity responses.",
        capabilities: ["Unified Neural Stream", "Emotional Voice Synthesis", "Advanced Spatial Vision", "Zero-latency reasoning"],
        benchmark: "LMSys Chatbot Arena #1",
        gradient: "from-emerald-500 via-teal-400 to-cyan-500",
        glowColor: "rgba(16,185,129,0.15)",
        accentColor: "text-emerald-400",
        borderColor: "border-emerald-500/20",
        bgColor: "bg-emerald-500/5",
        logoColor: "text-white",
        badgeGradient: "from-emerald-600 to-teal-500",
        releaseDate: "April 2026",
        trending: 96,
      },
      {
        _id: "model_4_claude47",
        name: "Claude 4.7 Sonnet",
        developer: "Anthropic",
        type: "Advanced Reasoning & Code",
        status: "🧠 SOTA Coding",
        statusColor: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
        description: "Anthropic's latest 4.7 series model optimized for advanced software engineering, complex multi-agent coding workflows, and precise visual comprehension.",
        capabilities: ["SWE-bench SOTA 95%", "200K Context Window", "Agentic Code Flow", "Precise Instruction Compliance"],
        benchmark: "95% SWE-bench SOTA",
        gradient: "from-indigo-600 via-violet-500 to-purple-500",
        glowColor: "rgba(99,102,241,0.15)",
        accentColor: "text-indigo-400",
        borderColor: "border-indigo-500/20",
        bgColor: "bg-indigo-500/5",
        logoColor: "text-white",
        badgeGradient: "from-indigo-600 to-violet-500",
        releaseDate: "April 2026",
        trending: 95,
      },
      {
        _id: "model_5_deepseekv4",
        name: "DeepSeek V4 Pro",
        developer: "DeepSeek",
        type: "Open-weights Mixture-of-Experts",
        status: "🌐 Open Weights",
        statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        description: "DeepSeek's flagship open-weights MoE model offering frontier-level performance at extreme cost-performance ratios. Highly capable in complex mathematical reasoning and local enterprise hosting.",
        capabilities: ["Open-weights SOTA", "Mixture-of-Experts (MoE)", "Cost-performance leader", "Multilingual Mastery"],
        benchmark: "Open MoE Champion",
        gradient: "from-blue-600 via-indigo-600 to-purple-500",
        glowColor: "rgba(59,130,246,0.15)",
        accentColor: "text-blue-400",
        borderColor: "border-blue-500/20",
        bgColor: "bg-blue-500/5",
        logoColor: "text-white",
        badgeGradient: "from-blue-600 to-indigo-600",
        releaseDate: "May 2026",
        trending: 92,
      },
      {
        _id: "model_6_grok43",
        name: "Grok 4.3",
        developer: "xAI",
        type: "Real-time Internet Grounded",
        status: "🤖 Realtime Info",
        statusColor: "text-rose-400 bg-rose-500/10 border-rose-500/20",
        description: "xAI's latest generation model natively grounded in real-time global news streams. Features powerful reasoning, massive long-context retrieval, and high-fidelity visual understanding.",
        capabilities: ["Real-time Stream Grounding", "1M Context Window", "Advanced Visual Analytics", "European/US News Mastery"],
        benchmark: "Real-time Grounding Lead",
        gradient: "from-rose-500 via-red-500 to-pink-500",
        glowColor: "rgba(244,63,94,0.15)",
        accentColor: "text-rose-400",
        borderColor: "border-rose-500/20",
        bgColor: "bg-rose-500/5",
        logoColor: "text-white",
        badgeGradient: "from-rose-600 to-pink-500",
        releaseDate: "May 2026",
        trending: 88,
      }
    ];
    saveToDisk();
  }
  return mockDb.trendingModels;
};

export const addMockTrendingModel = (modelData) => {
  const models = getMockTrendingModels();
  const newModel = {
    _id: `model_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    capabilities: modelData.capabilities || [],
    trending: Number(modelData.trending) || 80,
    ...modelData
  };
  models.push(newModel);
  saveToDisk();
  return newModel;
};

export const clearMockTrendingModels = () => {
  mockDb.trendingModels = [];
  saveToDisk();
  return true;
};
