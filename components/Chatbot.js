"use client";
import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, Compass, HelpCircle, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Chatbot() {
  const { user, token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am NEXUS, your AI academic advisor. ⚡ How can I help launch your learning journey today?",
      time: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    if (!textToSend) setInputText("");

    // Append student message
    setMessages((prev) => [...prev, { sender: "user", text, time: new Date() }]);
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      let botResponse = "";
      const lower = text.toLowerCase();

      if (lower.includes("course") || lower.includes("suggest") || lower.includes("recommend")) {
        botResponse = "Based on advanced career paths, I highly recommend starting with our **Introduction to Artificial Intelligence** (Free, 8h) for foundations. If you want high-scale coding, try **Full-Stack Web Development with Next.js** (14h) or **Advanced Deep Learning** (18h) for neural models!";
      } else if (lower.includes("roadmap") || lower.includes("beginner") || lower.includes("where to start")) {
        botResponse = "For beginners, the ideal roadmap is:\n1. **Core Fundamentals**: HTML, CSS, JS & basic Python\n2. **AI Basics**: Supervised learning & statistical datasets\n3. **Practical Deep Learning**: Backpropagation & PyTorch projects\n4. **Generative Tech**: Large Language Models & Prompt Engineering.\nCheck our interactive roadmap below the Hero banner on our home page!";
      } else if (lower.includes("cert") || lower.includes("free") || lower.includes("price")) {
        botResponse = "Absolutely! We offer both free foundational programs (like AI Intro) and paid advanced cohorts. You will earn a cryptography-verified certificate immediately upon completing 100% of the lessons in any course! Certificates are downloadable from your Student Dashboard.";
      } else if (lower.includes("ticket") || lower.includes("support") || lower.includes("admin") || lower.includes("human")) {
        if (user) {
          botResponse = "If you have a complex doubt, you can open a **Live Support Ticket** directly from your Student Dashboard. Dr. Aurora and our administration team typically reply within 2 hours!";
        } else {
          botResponse = "To submit support tickets and ask questions to our human instructors, please sign in or register for an account.";
        }
      } else {
        botResponse = "That is a fascinating query! To help you best, you can ask me to: \n- *'Suggest courses'* \n- *'Show beginner roadmap'* \n- *'Explain how to get certificates'*\nOr feel free to open a ticket for our instructors!";
      }

      setIsTyping(false);
      setMessages((prev) => [...prev, { sender: "bot", text: botResponse, time: new Date() }]);
    }, 1000);
  };

  const selectQuickOption = (option) => {
    handleSendMessage(option);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* WhatsApp Support Button */}
      <a
        href="https://wa.me/919571528101"
        target="_blank"
        rel="noopener noreferrer"
        title="WhatsApp Support"
        className="flex items-center justify-center w-12 h-12 bg-[#25D366] rounded-full shadow-lg text-white hover:scale-110 active:scale-95 transition-all group duration-300"
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-full shadow-neon-purple text-white hover:scale-110 active:scale-95 transition-all group duration-300"
        >
          <Sparkles className="w-6 h-6 animate-pulse group-hover:rotate-12" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[380px] h-[500px] glass-panel bg-cyber-bg/95 border border-white/10 rounded-2xl shadow-glass flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
          
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-cyber-primary/20 to-cyber-secondary/20 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-lg">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white font-display tracking-wider">NEXUS COGNITIVE BOT</h4>
                <div className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[10px] text-gray-400 font-medium">AI Advisor Online</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white hover:bg-white/5 p-1 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Deck */}
          <div
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-4 text-sm"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                    msg.sender === "user"
                      ? "bg-cyber-primary/30 border border-cyber-primary/40 text-white rounded-tr-none"
                      : "bg-white/5 border border-white/5 text-gray-200 rounded-tl-none whitespace-pre-line"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/5 text-gray-400 rounded-2xl rounded-tl-none px-4 py-2.5 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions Panel */}
          {messages.length === 1 && (
            <div className="p-3 bg-white/5 border-t border-white/5 grid grid-cols-2 gap-2">
              <button
                onClick={() => selectQuickOption("Suggest courses for me")}
                className="p-2 rounded-xl text-left bg-cyber-bg/50 border border-white/5 text-[11px] font-semibold text-gray-300 hover:border-cyber-secondary hover:text-white transition-all flex items-center justify-between"
              >
                <span>💡 Course Suggestions</span>
                <ArrowRight className="w-3 h-3 text-cyber-secondary" />
              </button>
              <button
                onClick={() => selectQuickOption("Show me the learning roadmap")}
                className="p-2 rounded-xl text-left bg-cyber-bg/50 border border-white/5 text-[11px] font-semibold text-gray-300 hover:border-cyber-primary hover:text-white transition-all flex items-center justify-between"
              >
                <span>🗺️ AI Roadmaps</span>
                <ArrowRight className="w-3 h-3 text-cyber-primary" />
              </button>
              <button
                onClick={() => selectQuickOption("How do I earn certificates?")}
                className="p-2 rounded-xl text-left bg-cyber-bg/50 border border-white/5 text-[11px] font-semibold text-gray-300 hover:border-cyber-primary hover:text-white transition-all flex items-center justify-between"
              >
                <span>🎓 Certificate Rules</span>
                <ArrowRight className="w-3 h-3 text-cyber-primary" />
              </button>
              <button
                onClick={() => selectQuickOption("Help me contact human support")}
                className="p-2 rounded-xl text-left bg-cyber-bg/50 border border-white/5 text-[11px] font-semibold text-gray-300 hover:border-cyber-secondary hover:text-white transition-all flex items-center justify-between"
              >
                <span>💬 Doubt Tickets</span>
                <ArrowRight className="w-3 h-3 text-cyber-secondary" />
              </button>
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-white/5 bg-cyber-bg/40 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask NEXUS AI..."
              className="flex-1 bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-cyber-secondary transition-colors"
            />
            <button
              type="submit"
              className="p-2.5 bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-xl text-white hover:scale-105 active:scale-95 transition-all shadow-neon-cyan"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
