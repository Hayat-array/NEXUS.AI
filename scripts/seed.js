const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// We define Mongoose models locally here to avoid Next.js environment resolution issues in pure Node scripts.
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "admin"], default: "student" },
  bio: { type: String, default: "" },
  profileImage: { type: String, default: "" },
  savedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
  certificates: [],
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
  duration: { type: String, required: true },
  instructor: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  thumbnail: { type: String, default: "" },
  videoUrl: { type: String, default: "" },
  resources: [{ name: String, url: String }],
  modules: [
    {
      title: { type: String, required: true },
      lessons: [
        {
          title: { type: String, required: true },
          duration: { type: String, required: true },
          videoUrl: { type: String, default: "" },
          notes: { type: String, default: "" },
        },
      ],
    },
  ],
});

const TicketSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  status: { type: String, enum: ["open", "in-progress", "resolved"], default: "open" },
  messages: [
    {
      sender: { type: String, enum: ["student", "admin"], required: true },
      senderName: { type: String, required: true },
      message: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
    },
  ],
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Course = mongoose.models.Course || mongoose.model("Course", CourseSchema);
const Ticket = mongoose.models.Ticket || mongoose.model("Ticket", TicketSchema);

const MONGODB_URI = "mongodb+srv://hayatali123786:newPassWord@cluster0.xkt1yq8.mongodb.net/ai-learning-platform";

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully!");

  // Clean existing collections
  console.log("Cleaning database collections...");
  await User.deleteMany({});
  await Course.deleteMany({});
  await Ticket.deleteMany({});
  console.log("Collections cleared.");

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash("password123", salt);

  // Seed Users
  console.log("Seeding users...");
  const studentUser = await User.create({
    name: "Alex Dev",
    email: "student@ai.com",
    password: hashedPassword,
    role: "student",
    bio: "Passionate student learning artificial intelligence and modern Next.js development.",
    profileImage: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
  });

  const adminUser = await User.create({
    name: "Dr. Aurora Cyber",
    email: "admin@ai.com",
    password: hashedPassword,
    role: "admin",
    bio: "Head of AI Curriculums and chief system administrator.",
    profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
    adminSecurity: {
      dob: new Date("1995-05-15"),
      aadhaarLast4: "1234",
    },
  });
  console.log("Users seeded successfully! Student: student@ai.com, Admin: admin@ai.com (Password: password123)");

  // Seed Courses
  console.log("Seeding courses...");
  const coursesData = [
    {
      title: "Introduction to Artificial Intelligence",
      slug: "intro-to-ai",
      description: "Delve into the foundational mechanics of Artificial Intelligence. Understand heuristic search, expert systems, basic neural network components, and explore the history of cognitive models from Turing to Modern Transformers.",
      category: "Artificial Intelligence",
      difficulty: "beginner",
      duration: "8 hours",
      instructor: "Dr. Aurora Cyber",
      price: 0, // Free
      thumbnail: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", // Mock video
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
      title: "Advanced Deep Learning & Neural Networks",
      slug: "advanced-deep-learning",
      description: "Deep dive into artificial neural networks. Learn Backpropagation, Convolutional Networks (CNNs), Recurrent Networks (RNNs) for sequential analysis, and build a transformer model from scratch in PyTorch.",
      category: "Deep Learning",
      difficulty: "advanced",
      duration: "18 hours",
      instructor: "Prof. Silas Vance",
      price: 99,
      thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=800",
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
      title: "Full-Stack Web Development with Next.js",
      slug: "nextjs-fullstack",
      description: "Master React, Server Components, API routes, layout middleware, Tailwind CSS utility designs, and database integrations. Build state-of-the-art interactive SaaS portals that operate at production scale.",
      category: "Web Development",
      difficulty: "intermediate",
      duration: "14 hours",
      instructor: "Alex Dev",
      price: 49,
      thumbnail: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&q=80&w=800",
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
      title: "Mastering Prompt Engineering & Generative AI",
      slug: "prompt-engineering-genai",
      description: "Learn zero-shot, few-shot, chain-of-thought, and tree-of-thought prompt configurations. Build LLM agents using LangChain, configure vector databases, and customize generative outputs for corporate workflows.",
      category: "Prompt Engineering",
      difficulty: "beginner",
      duration: "6 hours",
      instructor: "Dr. Aurora Cyber",
      price: 0,
      thumbnail: "https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&q=80&w=800",
      videoUrl: "https://www.w3schools.com/html/movie.mp4",
      resources: [{ name: "Corporate Prompt Library Guide", url: "#" }],
      modules: [
        {
          title: "Module 1: Prompt Frameworks",
          lessons: [
            {
              title: "Zero-shot and Few-shot In-Context Learning",
              duration: "18 min",
              videoUrl: "https://www.w3schools.com/html/movie.mp4",
              notes: "### Prompting Paradigms\n- **Zero-shot**: Directly asking the model to perform a task without examples.\n- **Few-shot**: Showing 2-3 examples of output formatting within the context to guide response schema.",
            },
          ],
        },
      ],
    },
  ];

  await Course.insertMany(coursesData);
  console.log("Courses seeded successfully!");

  // Seed Mock Support Tickets
  console.log("Seeding support queries...");
  await Ticket.create({
    userId: studentUser._id,
    userName: studentUser.name,
    userEmail: studentUser.email,
    title: "Question regarding backpropagation matrix shapes",
    description: "I'm having trouble calculating the dimensions of weights in Module 1, Lesson 1 of Advanced Deep Learning.",
    status: "open",
    messages: [
      {
        sender: "student",
        senderName: studentUser.name,
        message: "Hi Dr. Aurora, in the backprop math derivation, does weight matrix W_l have dimensions of [Neurons_{l}, Neurons_{l-1}] or the transpose?",
      },
    ],
  });

  await Ticket.create({
    userId: studentUser._id,
    userName: studentUser.name,
    userEmail: studentUser.email,
    title: "Need support with local environment setup in Next.js",
    description: "Getting database connection timeout on port 27017.",
    status: "in-progress",
    messages: [
      {
        sender: "student",
        senderName: studentUser.name,
        message: "Hello! My app works fine, but when connecting to my local Mongoose connection I get a timeout error. Can you help?",
      },
      {
        sender: "admin",
        senderName: adminUser.name,
        message: "Hi Alex, please make sure your local MongoDB service is running. Try executing `mongod` in your terminal or use the Atlas cloud URI directly. Let me know if that works!",
      },
    ],
  });

  console.log("Support queries seeded successfully!");

  console.log("Database seeded completely!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Error during seeding database:", err);
  process.exit(1);
});
