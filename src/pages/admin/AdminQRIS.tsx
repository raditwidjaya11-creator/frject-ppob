import React, { useState, useEffect, useRef } from "react";
import { 
  QrCode, 
  Upload, 
  Trash2, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  X,
  Loader2,
  RefreshCw,
  Download
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { QRISPayment } from "../../types";
import { motion, AnimatePresence } from "motion/react";

export default function AdminQRIS() {
  const [qrisList, setQrisList] = useState<QRISPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [notif, setNotif] = useState({ show: false, message: "", type: "success" });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchQRIS = async () => {
    const { data } = await supabase
      .from('payment_qris')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) {
      setQrisList(data as QRISPayment[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQRIS();

    const channel = supabase
      .channel('admin-qris-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_qris' }, () => {
        fetchQRIS();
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      setError("Hanya file PNG atau JPG yang diperbolehkan");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Maksimal ukuran file adalah 2MB");
      return;
    }

    setError("");
    setIsUploading(true);
    setProgress(10); // Mock starting progress

    try {
      const fileName = `${Date.now()}_${file.name}`;
      const filePath = `qris/${fileName}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('qris')
        .upload(filePath, file);

      if (uploadError) throw uploadError;
      setProgress(70);

      const { data: urlData } = supabase.storage
        .from('qris')
        .getPublicUrl(filePath);
      
      if (!urlData.publicUrl) throw new Error("Gagal mendapatkan URL publik.");

      await supabase.from('payment_qris').insert([{
        image_url: urlData.publicUrl,
        storage_path: filePath,
        is_active: qrisList.length === 0, // Make primary if first one
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }]);

      showNotification("QRIS berhasil diunggah");
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      setError("Terjadi kesalahan: " + (err.message || "Gagal mengunggah file. Pastikan bucket 'qris' sudah dibuat dan memiliki kebijakan akses publik."));
      setIsUploading(false);
    }
  };

  const toggleStatus = async (qris: QRISPayment) => {
    try {
      const { error } = await supabase
        .from('payment_qris')
        .update({
          is_active: !qris.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', qris.id);
      
      if (error) throw error;
      showNotification(`QRIS ${!qris.is_active ? 'diaktifkan' : 'dinonaktifkan'}`);
    } catch (err: any) {
      showNotification("Gagal mengubah status: " + err.message, "error");
    }
  };

  const handleDelete = async (qris: any) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus QRIS ini?")) return;
    try {
      // Delete from storage if storage_path exists
      if (qris.storage_path) {
        await supabase.storage
          .from('qris')
          .remove([qris.storage_path])
          .catch(e => console.error("Storage delete error:", e));
      }

      const { error } = await supabase
        .from('payment_qris')
        .delete()
        .eq('id', qris.id);
      
      if (error) throw error;
      showNotification("QRIS berhasil dihapus");
    } catch (err: any) {
      showNotification("Gagal menghapus QRIS: " + err.message, "error");
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">QRIS Pembayaran</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Kelola QR kode untuk top up saldo</p>
        </div>
        <div className="flex items-center gap-4">
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*"
            />
            <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl transition-all font-bold shadow-xl shadow-indigo-900/40 flex items-center gap-2 w-fit disabled:opacity-50"
            >
                {isUploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                {isUploading ? "Mengunggah..." : "Upload QRIS Baru"}
            </button>
        </div>
      </div>

      {isUploading && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border-indigo-500/30 bg-indigo-500/5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500 rounded-lg text-white">
                <Upload size={16} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Sedang Mengunggah...</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Jangan tutup halaman ini</p>
              </div>
            </div>
            <span className="text-xl font-black text-indigo-400">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
            />
          </div>
        </motion.div>
      )}

      {error && (
        <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-rose-500/10 text-rose-400 text-xs rounded-xl flex gap-3 items-center font-bold border border-rose-500/20 uppercase tracking-widest"
        >
            <AlertCircle size={16} />
            {error}
        </motion.div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="text-center py-24 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Memuat data QRIS...</div>
      ) : qrisList.length === 0 ? (
        <div className="glass-card py-24 flex flex-col items-center justify-center gap-4 border-dashed">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-slate-700">
                <QrCode size={32} />
            </div>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[12px]">Belum ada QRIS yang diunggah</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-white font-bold">
            {qrisList.map((qris) => (
                <motion.div 
                    key={qris.id}
                    layout
                    className="glass-card group overflow-hidden flex flex-col"
                >
                    <div className="aspect-square relative overflow-hidden bg-white">
                        <img 
                            src={qris.image_url} 
                            alt="QRIS" 
                            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-4 right-4 flex gap-2">
                             <button 
                                onClick={() => toggleStatus(qris)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] uppercase font-black tracking-widest transition-all shadow-lg ${
                                    qris.is_active 
                                    ? "bg-emerald-500 text-white" 
                                    : "bg-slate-900 text-slate-400 border border-white/10"
                                }`}
                            >
                                {qris.is_active ? (
                                    <><CheckCircle size={12} /> Aktif</>
                                ) : (
                                    <><XCircle size={12} /> Nonaktif</>
                                )}
                            </button>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            <span>Diunggah pada</span>
                            <span>{qris.created_at ? new Date(qris.created_at).toLocaleDateString('id-ID') : 'Baru saja'}</span>
                        </div>
                        <div className="flex grid grid-cols-2 gap-3">
                             <a 
                                href={qris.image_url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl transition-all text-xs"
                            >
                                <Download size={14} /> Lihat
                            </a>
                            <button 
                                onClick={() => handleDelete(qris)}
                                className="flex items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 py-3 rounded-xl transition-all text-xs"
                            >
                                <Trash2 size={14} /> Hapus
                            </button>
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
      )}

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
