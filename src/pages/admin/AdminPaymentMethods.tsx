import React, { useState, useEffect } from "react";
import { 
  CreditCard, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Banknote,
  X
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { PaymentMethod } from "../../types";
import { motion, AnimatePresence } from "motion/react";

export default function AdminPaymentMethods() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMethod, setCurrentMethod] = useState<Partial<PaymentMethod> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notif, setNotif] = useState({ show: false, message: "", type: "success" });

  const fetchMethods = async () => {
    const { data } = await supabase
      .from('payment_methods')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) {
      setMethods(data as PaymentMethod[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMethods();

    const channel = supabase
      .channel('payment-methods-admin-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_methods' }, () => {
        fetchMethods();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const showNotification = (message: string, type: "success" | "error" = "success") => {
    setNotif({ show: true, message, type });
    setTimeout(() => setNotif({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (method?: PaymentMethod) => {
    if (method) {
      setCurrentMethod(method);
    } else {
      setCurrentMethod({
        bank_name: "",
        account_number: "",
        account_holder: "",
        is_active: true
      });
    }
    setError("");
    setIsModalOpen(true);
  };

  const validate = async () => {
    if (!currentMethod?.bank_name || !currentMethod?.account_number || !currentMethod?.account_holder) {
      setError("Semua field wajib diisi");
      return false;
    }

    // Check for duplicates if it's a new method
    if (!currentMethod.id) {
        const { data, error } = await supabase
            .from('payment_methods')
            .select('id')
            .eq('account_number', currentMethod.account_number);
        
        if (data && data.length > 0) {
            setError("Nomor rekening sudah terdaftar");
            return false;
        }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(await validate())) return;

    setIsSubmitting(true);
    try {
      if (currentMethod?.id) {
        // Update
        const { error } = await supabase
          .from('payment_methods')
          .update({
            bank_name: currentMethod.bank_name,
            account_number: currentMethod.account_number,
            account_holder: currentMethod.account_holder,
            is_active: currentMethod.is_active,
            updated_at: new Date().toISOString()
          })
          .eq('id', currentMethod.id);
        
        if (error) throw error;
        showNotification("Rekening berhasil diperbarui");
      } else {
        // Create
        const { error } = await supabase
          .from('payment_methods')
          .insert([{
            ...currentMethod,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }]);
        
        if (error) throw error;
        showNotification("Rekening berhasil ditambahkan");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setError("Gagal menyimpan data: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (method: PaymentMethod) => {
    try {
      const { error } = await supabase
        .from('payment_methods')
        .update({
          is_active: !method.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', method.id);
      
      if (error) throw error;
      showNotification(`Rekening ${!method.is_active ? 'diaktifkan' : 'dinonaktifkan'}`);
    } catch (err: any) {
      showNotification("Gagal mengubah status: " + err.message, "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus rekening ini?")) return;
    try {
      const { error } = await supabase
        .from('payment_methods')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      showNotification("Rekening berhasil dihapus");
    } catch (err: any) {
      showNotification("Gagal menghapus rekening: " + err.message, "error");
    }
  };

  const filteredMethods = methods.filter(m => 
    m.bank_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.account_number.includes(searchTerm) ||
    m.account_holder.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">Rekening Bank</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Kelola metode pembayaran top up</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl transition-all font-bold shadow-xl shadow-indigo-900/40 flex items-center gap-2 w-fit"
        >
          <Plus size={20} />
          Tambah Rekening
        </button>
      </div>

      {/* Search & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text"
            placeholder="Cari bank, nomor rekening, atau pemilik..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
          />
        </div>
        <div className="glass-card px-6 py-4 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total</span>
            <span className="text-2xl font-black text-white">{methods.length}</span>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Bank</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">No. Rekening</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Pemilik</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-bold">
              {loading ? (
                <tr>
                   <td colSpan={5} className="px-6 py-12 text-center text-slate-500">Memuat data...</td>
                </tr>
              ) : filteredMethods.length === 0 ? (
                <tr>
                   <td colSpan={5} className="px-6 py-12 text-center text-slate-500">Tidak ada rekening ditemukan</td>
                </tr>
              ) : filteredMethods.map((m) => (
                <tr key={m.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
                        <Banknote size={20} />
                      </div>
                      <span className="text-white">{m.bank_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-300">{m.account_number}</td>
                  <td className="px-6 py-4 text-slate-300">{m.account_holder}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleStatus(m)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] uppercase font-black tracking-widest transition-all ${
                        m.is_active 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      }`}
                    >
                      {m.is_active ? (
                        <><CheckCircle size={12} /> Aktif</>
                      ) : (
                        <><XCircle size={12} /> Nonaktif</>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenModal(m)}
                        className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(m.id)}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card p-10 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {currentMethod?.id ? "Edit Rekening" : "Tambah Rekening Baru"}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-4 bg-rose-500/10 text-rose-400 text-xs rounded-xl flex gap-3 items-center font-bold border border-rose-500/20 uppercase tracking-widest">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nama Bank</label>
                  <input 
                    type="text"
                    required
                    value={currentMethod?.bank_name || ""}
                    onChange={(e) => setCurrentMethod({ ...currentMethod, bank_name: e.target.value })}
                    placeholder="Contoh: BCA, Mandiri, BRI..."
                    className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nomor Rekening</label>
                  <input 
                    type="text"
                    required
                    value={currentMethod?.account_number || ""}
                    onChange={(e) => setCurrentMethod({ ...currentMethod, account_number: e.target.value })}
                    placeholder="000123456789"
                    className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Atas Nama</label>
                  <input 
                    type="text"
                    required
                    value={currentMethod?.account_holder || ""}
                    onChange={(e) => setCurrentMethod({ ...currentMethod, account_holder: e.target.value })}
                    placeholder="Nama lengkap sesuai buku tabungan"
                    className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  />
                </div>

                <div className="flex items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                   <input 
                    type="checkbox"
                    id="isActive"
                    checked={currentMethod?.is_active || false}
                    onChange={(e) => setCurrentMethod({ ...currentMethod, is_active: e.target.checked })}
                    className="w-5 h-5 rounded-lg bg-white/5 border-white/10 text-indigo-600 focus:ring-indigo-500/50"
                   />
                   <label htmlFor="isActive" className="text-sm font-bold text-slate-300 cursor-pointer">Rekening Aktif (Tampilkan di Top Up)</label>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-900/40 hover:bg-indigo-500 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? "MENYIMPAN..." : (currentMethod?.id ? "UPDATE" : "SIMPAN")}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {notif.show && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-8 right-8 z-[60] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold border ${
              notif.type === 'success' 
                ? "bg-emerald-500 text-white border-emerald-400" 
                : "bg-rose-500 text-white border-rose-400"
            }`}
          >
            {notif.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            {notif.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
