import React, { useState, useEffect } from "react";
import { 
  MessageSquare, 
  Search, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Filter,
  ChevronLeft
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { ChatLog } from "../../types";
import { motion, AnimatePresence } from "motion/react";

export default function AdminChatLogs() {
  const [logs, setLogs] = useState<ChatLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "unanswered" | "replied">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchLogs = async () => {
    const { data } = await supabase
      .from('chat_logs')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) {
      setLogs(data as ChatLog[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filter]);

  useEffect(() => {
    fetchLogs();

    const channel = supabase
      .channel('chat-logs-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_logs' }, () => {
        fetchLogs();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus log chat ini?")) return;
    try {
      const { error } = await supabase
        .from('chat_logs')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    } catch (err: any) {
      alert("Hapus gagal: " + err.message);
    }
  };

  const markReplied = async (id: string) => {
    try {
      const { error } = await supabase
        .from('chat_logs')
        .update({ status: "replied" })
        .eq('id', id);
      
      if (error) throw error;
    } catch (err: any) {
      alert("Gagal memperbarui: " + err.message);
    }
  };

  const filteredLogs = logs.filter(log => {
      const matchesSearch = log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.last_message.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filter === "all" || log.status === filter;
      return matchesSearch && matchesFilter;
  });

  // Pagination logic
  const totalItems = filteredLogs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight leading-none group flex items-center gap-3">
             <MessageSquare size={32} className="text-indigo-500" /> Chat Logs
          </h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">Daftar pertanyaan user yang tidak ditemukan bot</p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text"
            placeholder="Cari user atau pesan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
          />
        </div>
        <div className="bg-white/5 rounded-2xl border border-white/10 p-1 flex gap-1">
            {["all", "unanswered", "replied"].map((f) => (
                <button
                    key={f}
                    onClick={() => setFilter(f as any)}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        filter === f ? "bg-indigo-600 text-white shadow-lg" : "text-slate-500 hover:text-white"
                    }`}
                >
                    {f === 'all' ? 'Semua' : f === 'unanswered' ? 'Pending' : 'Selesai'}
                </button>
            ))}
        </div>
        <div className="glass-card px-6 py-4 flex items-center justify-between border-indigo-500/20">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Unanswered</span>
            <span className="text-2xl font-black text-rose-400">{logs.filter(l => l.status === 'unanswered').length}</span>
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-20 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Memuat data logs...</div>
        ) : paginatedLogs.length === 0 ? (
          <div className="glass-card py-20 text-center border-dashed">
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[12px]">Tidak ada logs ditemukan</p>
          </div>
        ) : paginatedLogs.map((log) => (
          <motion.div 
            key={log.id}
            layout
            className={`glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 group border-l-4 ${
                log.status === 'unanswered' ? "border-l-rose-500" : "border-l-emerald-500"
            }`}
          >
            <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    log.status === 'unanswered' ? "bg-rose-500/10 text-rose-400" : "bg-emerald-500/10 text-emerald-400"
                }`}>
                    {log.status === 'unanswered' ? <AlertCircle size={24} /> : <CheckCircle size={24} />}
                </div>
                <div>
                   <div className="flex items-center gap-3 mb-1">
                      <span className="text-white font-bold tracking-tight">{log.user_email}</span>
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-1">
                          <Clock size={10} />
                          {log.created_at ? new Date(log.created_at).toLocaleString('id-ID') : 'Baru saja'}
                      </span>
                   </div>
                   <p className="text-slate-400 font-bold text-sm bg-white/5 p-3 rounded-xl border border-white/5 mt-2 italic shadow-inner">
                      "{log.last_message}"
                   </p>
                </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center">
                {log.status === 'unanswered' && (
                    <button 
                        onClick={() => markReplied(log.id!)}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-900/40 hover:bg-emerald-400 transition-all flex items-center gap-2"
                    >
                        <CheckCircle size={14} /> Mark Read
                    </button>
                )}
                <button 
                    onClick={() => handleDelete(log.id!)}
                    className="p-2 text-slate-600 hover:text-rose-400 transition-colors"
                >
                    <Trash2 size={20} />
                </button>
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight size={20} />
                </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-10 h-10 rounded-xl font-bold text-xs transition-all ${
                  currentPage === page
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/40"
                    : "bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10"
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
