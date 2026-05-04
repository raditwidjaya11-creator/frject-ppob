import React, { useState, useEffect, useRef } from "react";
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  User, 
  ChevronRight,
  Headphones,
  Search,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FAQ_DATA } from "../constants";
import { ChatMessage, FAQItem } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const QUICK_REPLIES = [
  "Cara Top Up",
  "Cek Transaksi",
  "Harga Produk",
  "Lupa Password",
  "Hubungi Admin"
];

export default function Chatbot() {
  const { profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      text: "Halo! Saya Asisten Forsdigpay. Ada yang bisa saya bantu hari ini?",
      sender: "bot",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const findResponse = (query: string): string | null => {
    const normalizedQuery = query.toLowerCase();
    
    // Exact or partial match with question or keywords
    const match = FAQ_DATA.find(faq => 
      faq.question.toLowerCase().includes(normalizedQuery) ||
      faq.keywords.some(kw => normalizedQuery.includes(kw.toLowerCase()))
    );

    return match ? match.answer : null;
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    // Simulate thinking delay
    setTimeout(async () => {
      const botAnswer = findResponse(text);
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: botAnswer || "Maaf, saya belum menemukan jawaban yang pas untuk itu. Mau saya sampaikan ke Admin agar segera dibantu?",
        sender: "bot",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);

      // If no answer found, log to Firestore for admin
      if (!botAnswer) {
        try {
          await addDoc(collection(db, "chat_logs"), {
            userId: profile?.uid || "anonymous",
            userEmail: profile?.email || "anonymous",
            lastMessage: text,
            status: "unanswered",
            createdAt: serverTimestamp()
          });
        } catch (e) {
          console.error("Failed to log chat:", e);
        }
      }
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] font-sans">
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-500 ${
          isOpen ? "bg-indigo-600 rotate-90" : "bg-gradient-to-tr from-indigo-600 to-violet-600 text-white"
        }`}
      >
        {isOpen ? <X size={24} className="text-white" /> : <MessageCircle size={28} className="text-white" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse" />
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] h-[550px] bg-slate-950 border border-white/10 rounded-[30px] shadow-2xl overflow-hidden flex flex-col backdrop-blur-xl"
          >
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-indigo-600/20 to-violet-600/20 border-b border-white/5 flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-900/40">
                <Bot size={24} />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg tracking-tight">Forsdig Assist</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Self Service Bot</span>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center mt-1 shrink-0 ${
                      msg.sender === "user" ? "bg-white/10 text-white" : "bg-indigo-600 text-white"
                    }`}>
                      {msg.sender === "user" ? <User size={14} /> : <Sparkles size={14} />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                      msg.sender === "user" 
                        ? "bg-white/5 text-white rounded-tr-none border border-white/10" 
                        : "bg-indigo-600/10 text-white rounded-tl-none border border-indigo-500/20"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies & Input */}
            <div className="p-6 bg-white/5 space-y-4 border-t border-white/5">
              <div className="flex flex-wrap gap-2">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleSend(reply)}
                    className="px-4 py-2 bg-white/5 hover:bg-indigo-600/20 text-white border border-white/10 hover:border-indigo-500/30 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    {reply}
                  </button>
                ))}
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(inputText);
                }}
                className="relative"
              >
                <input
                  type="text"
                  placeholder="Tulis pertanyaan Anda..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 text-white flex items-center justify-center rounded-xl hover:bg-indigo-500 transition-colors disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>
              
              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                <Headphones size={12} />
                <span>Admin Online Pkl 08:00 - 22:00 WIB</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
