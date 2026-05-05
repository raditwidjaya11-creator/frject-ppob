import React, { useState } from "react";
import { motion } from "motion/react";
import { Settings as SettingsIcon, Save, Info, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";

export default function Settings() {
  const { profile, isMitra } = useAuth();
  const [markup, setMarkup] = useState(profile?.markup || 0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid) return;

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          markup: Number(markup),
          updated_at: new Date().toISOString(),
        })
        .eq('uid', profile.uid);
      
      if (error) throw error;
      setMessage({ type: "success", text: "Konfigurasi markup berhasil disimpan!" });
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Gagal menyimpan konfigurasi." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 pt-8 px-4">
      <div className="text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[10px] font-black uppercase tracking-widest"
        >
          <SettingsIcon size={12} />
          User Account Configuration
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-black text-white tracking-tighter"
        >
          Pengaturan Akun
        </motion.h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8 border-white/5"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
              <h3 className="text-xl font-bold text-white tracking-tight">Konfigurasi Markup (Laba)</h3>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">
                  Default Markup Per Transaksi (Rp)
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">Rp</div>
                  <input
                    type="number"
                    value={markup}
                    onChange={(e) => setMarkup(Number(e.target.value))}
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                    placeholder="Contoh: 1000"
                    min="0"
                  />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed italic">
                  * Markup ini akan ditambahkan secara otomatis ke harga beli produk. Nilai ini akan menjadi keuntungan bersih Anda per transaksi.
                </p>
              </div>

              {message.text && (
                <div className={`p-4 rounded-xl flex gap-3 items-center font-bold text-xs border ${
                  message.type === "success" 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                }`}>
                  {message.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full glass bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg py-5 rounded-2xl shadow-2xl shadow-indigo-900/40 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
              >
                {loading ? "MENYIMPAN..." : (
                  <>
                    <Save size={20} />
                    SIMPAN PERUBAHAN
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 border-indigo-500/20 bg-indigo-500/5"
          >
            <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
              <Info size={16} className="text-indigo-400" />
              Info Strategi Laba
            </h4>
            <div className="space-y-4">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Pasar Umum</p>
                <p className="text-xs text-slate-300">Markup Rp 1.000 - Rp 2.000 sangat ideal untuk transaksi Pulsa & Paket Data agar tetap bersaing.</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Pasar Premium</p>
                <p className="text-xs text-slate-300">Untuk produk Games atau PLN, Anda bisa mengatur markup hingga Rp 3.000 atau lebih.</p>
              </div>
              <p className="text-[10px] text-slate-600 font-medium">
                Catatan: Total harga yang dibayar pembeli = Harga Produk + Biaya Admin + Markup Anda.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
