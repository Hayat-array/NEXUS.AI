import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundParticles from "@/components/BackgroundParticles";
import Chatbot from "@/components/Chatbot";

export const metadata = {
  title: "NEXUS.AI - Learn AI & Advanced Development Startup",
  description: "Futuristic AI Learning & Development platform. Master Neural Networks, Deep Learning, Prompt Engineering, and modern Full-Stack Engineering from Beginner to Advanced.",
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>🧠</text></svg>',
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col justify-between">
        <AuthProvider>
          <BackgroundParticles />
          <Navbar />
          <main className="flex-1 w-full relative z-10">
            {children}
          </main>
          <Chatbot />
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
