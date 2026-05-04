import React, { useState } from "react";
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  MessageCircle,
  Smartphone,
  Wallet,
  ShieldCheck,
  AlertTriangle,
  Users,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FAQ_DATA } from "../constants";

type Category = "all" | "akun" | "topup" | "transaksi" | "pembayaran" | "keamanan" | "error" | "mitra" | "kendala_transaksi" | "keamanan_akun" | "promo";

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const categories = [
    { id: "all", label: "Semua", icon: HelpCircle },
    { id: "akun", label: "Akun", icon: Users },
    { id: "keamanan_akun", label: "Keamanan", icon: ShieldCheck },
    { id: "topup", label: "Top Up", icon: Wallet },
    { id: "transaksi", label: "Transaksi", icon: Smartphone },
    { id: "kendala_transaksi", label: "Kendala", icon: AlertTriangle },
    { id: "promo", label: "Promo", icon: Sparkles },
  ];

  const filteredFAQ = FAQ_DATA.filter(faq => {
    const matchesCategory = activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         faq.keywords.some(kw => kw.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600/10 text-indigo-400 rounded-full border border-indigo-500/20 text-xs font-black uppercase tracking-widest">
            <HelpCircle size={14} /> Pusat Bantuan
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">Ada yang bisa kami bantu?</h1>
        <p className="text-slate-400 font-medium max-w-xl mx-auto leading-relaxed">
          Temukan jawaban cepat untuk pertanyaan umum mengenai layanan Forsdigpay.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative group max-w-2xl mx-auto">
        <div className="absolute inset-0 bg-indigo-600/20 blur-2xl group-hover:bg-indigo-600/30 transition-all duration-500 opacity-0 group-focus-within:opacity-100 rounded-full" />
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={24} />
          <input 
            type="text"
            placeholder="Ketik kata kunci (misal: top up, gagal, password)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/50 border border-white/10 rounded-[30px] p-6 pl-16 text-white text-lg font-bold placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all backdrop-blur-xl"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap justify-center gap-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as Category)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-bold text-sm ${
              activeCategory === cat.id 
                ? "bg-indigo-600 text-white shadow-xl shadow-indigo-900/40 translate-y-[-2px]" 
                : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/5"
            }`}
          >
            <cat.icon size={18} />
            {cat.label}
          </button>
        ))}
      </div>

      {/* FAQ List */}
      <div className="grid gap-4">
        {filteredFAQ.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-[40px] border border-dashed border-white/10">
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[12px]">Pencarian tidak ditemukan</p>
            <p className="text-white font-medium mt-2">Coba kata kunci lain atau hubungi Admin.</p>
          </div>
        ) : (
          filteredFAQ.map((faq, idx) => (
            <motion.div 
              key={idx}
              layout
              className={`glass-card overflow-hidden transition-all duration-500 ${
                expandedIndex === idx ? "ring-2 ring-indigo-500/50" : "hover:border-white/20"
              }`}
            >
              <button 
                onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="text-white font-bold md:text-lg pr-4">{faq.question}</span>
                <div className={`p-2 rounded-xl transition-colors ${expandedIndex === idx ? "bg-indigo-600 text-white" : "bg-white/5 text-slate-500"}`}>
                  {expandedIndex === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
              </button>
              <AnimatePresence>
                {expandedIndex === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="p-6 pt-0 text-slate-400 font-medium leading-relaxed border-t border-white/5 mt-2 bg-white/[0.02]">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>

      {/* CTA Section */}
      <div className="p-10 md:p-12 glass-card bg-gradient-to-br from-indigo-600/10 to-violet-600/10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left border-indigo-500/20">
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Belum menemukan jawaban?</h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Tanyakan langsung kepada asisten digital kami</p>
        </div>
        <button className="flex items-center gap-3 bg-white text-indigo-600 px-8 py-5 rounded-3xl font-black shadow-2xl transition-all hover:scale-105 active:scale-95 group">
            <MessageCircle size={24} />
            CHAT OTOMATIS
        </button>
      </div>
    </div>
  );
}
