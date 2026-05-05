import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { 
  Plus, 
  Wallet, 
  ChevronRight, 
  CreditCard, 
  Building2, 
  QrCode,
  CheckCircle2,
  Image as ImageIcon,
  Banknote,
  Download
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { PaymentMethod, QRISPayment } from "../types";

export default function Topup() {
  const { profile, isAdmin } = useAuth();
  
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState<number | "">("");
  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [methodsLoading, setMethodsLoading] = useState(true);
  const [activeQRIS, setActiveQRIS] = useState<QRISPayment | null>(null);

  useEffect(() => {
    const fetchMethods = async () => {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('is_active', true);
      
      if (data && data.length > 0) {
        setPaymentMethods(data as PaymentMethod[]);
        // Auto select first method if possible
        if (data.length > 0) {
          setMethod(data[0].id);
        }
      }
      setMethodsLoading(false);
    };

    const fetchQRIS = async () => {
      const { data, error } = await supabase
        .from('payment_qris')
        .select('*')
        .eq('is_active', true)
        .limit(1);
      
      if (data && data.length > 0) {
        const qris = data[0] as QRISPayment;
        setActiveQRIS(qris);
        // If no method selected yet and QRIS is available, could select it
        setMethod(prev => prev || "qris");
      } else {
        setActiveQRIS(null);
      }
    };

    fetchMethods();
    fetchQRIS();

    // Subscribe to changes
    const methodsChannel = supabase
      .channel('payment-methods-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_methods' }, () => {
        fetchMethods();
      })
      .subscribe();

    const qrisChannel = supabase
      .channel('qris-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_qris' }, () => {
        fetchQRIS();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(methodsChannel);
      supabase.removeChannel(qrisChannel);
    };
  }, []);

  if (isAdmin) {
    return <Navigate to="/admin" />;
  }

  const handleTopupRequest = async () => {
    if (!amount || !method || !profile?.uid) return;
    setLoading(true);
    try {
      const paymentMethodsList = [
        ...paymentMethods,
        ...(activeQRIS ? [{ id: "qris", bank_name: "QRIS All Payment", account_holder: "Otomatis QR", account_number: "Scan QR" }] : [])
      ] as any[];
      const selectedMethod = paymentMethodsList.find(m => m.id === method);
      
      const { error } = await supabase.from('topups').insert([{
        user_id: profile.uid,
        user_name: profile.display_name,
        amount: Number(amount),
        payment_method: selectedMethod 
          ? (method === 'qris' ? 'QRIS' : `${selectedMethod.bank_name} - ${selectedMethod.account_number}`) 
          : method,
        status: "pending",
        created_at: new Date().toISOString(),
      }]);

      if (error) throw error;
      setStep(3);
    } catch (err) {
      console.error(err);
      alert("Gagal mengirim permintaan top up.");
    } finally {
      setLoading(false);
    }
  };

  const paymentMethodsList = [
    ...paymentMethods,
    ...(activeQRIS ? [{ id: "qris", bank_name: "QRIS All Payment", account_holder: "Otomatis QR", account_number: "Scan QR", icon: QrCode }] : [])
  ];

  const selectedMethod = paymentMethodsList.find(m => m.id === method);

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div className="glass-card p-8 flex items-center gap-6">
        <div className="p-4 bg-indigo-500/20 text-indigo-400 rounded-2xl shadow-inner border border-indigo-500/20">
           <Wallet size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight leading-tight">Isi Saldo Forsdigpay</h2>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Layanan top up saldo cepat & aman</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="space-y-6"
          >
            <div className="glass-card p-10">
               <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 ml-1">Pilih Nominal Top Up</label>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                  {[50000, 100000, 250000, 500000, 1000000].map(val => (
                    <button
                      key={val}
                      onClick={() => setAmount(val)}
                      className={`py-5 px-2 rounded-2xl border-2 font-black text-sm transition-all duration-300 ${
                        amount === val 
                          ? "border-indigo-500 bg-indigo-500/20 text-white shadow-xl shadow-indigo-500/10" 
                          : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                      }`}
                    >
                      Rp {val.toLocaleString("id-ID")}
                    </button>
                  ))}
               </div>
               
               <div className="relative">
                 <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 border-r border-white/10 pr-4">
                    <CreditCard className="text-slate-500" size={20} />
                 </div>
                 <input 
                   type="number" 
                   value={amount}
                   onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                   placeholder="Atau masukkan nominal lainnya..."
                   className="w-full pl-16 pr-4 py-5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-black text-xl"
                 />
               </div>
            </div>

            <button
               disabled={!amount}
               onClick={() => setStep(2)}
               className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg py-5 rounded-2xl shadow-2xl shadow-indigo-900/40 flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:grayscale"
            >
               LANJUTKAN PEMBAYARAN <ChevronRight size={22} />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass-card overflow-hidden">
               <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-bold text-white text-lg">Metode Pembayaran</h3>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Total</p>
                    <p className="text-lg font-black text-indigo-400 leading-none">Rp {Number(amount).toLocaleString("id-ID")}</p>
                  </div>
               </div>
               <div className="p-6 space-y-4">
                 {methodsLoading ? (
                    <div className="text-center py-8 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Memuat metode pembayaran...</div>
                 ) : paymentMethodsList.length === 0 ? (
                    <div className="text-center py-8 text-rose-400 font-bold uppercase tracking-widest text-[10px] bg-rose-500/5 rounded-2xl border border-rose-500/10">Metode pembayaran tidak tersedia</div>
                 ) : paymentMethodsList.map((m: any) => (
                   <button
                     key={m.id}
                     onClick={() => setMethod(m.id)}
                     className={`w-full flex items-center gap-5 p-5 rounded-3xl border transition-all duration-300 text-left relative overflow-hidden group ${
                       method === m.id 
                         ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10" 
                         : "border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10"
                     }`}
                   >
                     <div className={`p-4 rounded-2xl transition-colors ${method === m.id ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-500'}`}>
                        {m.icon ? <m.icon size={26} /> : <Banknote size={26} />}
                     </div>
                     <div className="flex-1">
                        <p className={`font-bold transition-colors ${method === m.id ? 'text-white' : 'text-slate-300 hover:text-white'}`}>{m.bank_name}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">A/N {m.account_holder}</p>
                     </div>
                     <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${method === m.id ? 'border-indigo-500 bg-indigo-500 scale-110' : 'border-slate-800'}`}>
                        {method === m.id && <CheckCircle2 size={16} className="text-white" />}
                     </div>
                   </button>
                 ))}
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setStep(1)} className="bg-white/5 border border-white/10 text-white font-bold py-5 rounded-2xl hover:bg-white/10 transition-all">Kembali</button>
              <button 
                disabled={!method || loading} 
                onClick={handleTopupRequest}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-5 rounded-2xl shadow-xl shadow-indigo-900/20 flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:grayscale"
              >
                {loading ? "MENGIRIM..." : "KONFIRMASI TOP UP"}
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 text-center space-y-8"
          >
            <div className="w-24 h-24 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 border border-emerald-500/30">
               <CheckCircle2 size={48} />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-white tracking-tight">Permintaan Dikirim!</h2>
              <p className="text-slate-400 font-medium max-w-sm mx-auto leading-relaxed">
                Silakan lakukan pembayaran sebesar <span className="text-indigo-400 font-black text-lg underline underline-offset-4 decoration-indigo-400/30">Rp {Number(amount).toLocaleString("id-ID")}</span> ke rekening berikut:
              </p>
              
              {selectedMethod && (
                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 mt-4">
                    {method === 'qris' && activeQRIS ? (
                        <div className="space-y-4">
                            <div className="bg-white p-4 rounded-2xl inline-block shadow-2xl">
                                <img src={activeQRIS.image_url} alt="QRIS" className="w-48 h-48 object-contain" />
                            </div>
                            <div className="flex justify-center gap-3">
                                <a 
                                    href={activeQRIS.image_url} 
                                    download="QRIS_FORSDIGPAY.png"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs flex items-center gap-2 hover:bg-indigo-500 transition-colors"
                                >
                                    <Download size={14} /> Simpan QR
                                </a>
                            </div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pindai kode QR di atas menggunakan aplikasi pembayaran apa pun (Gopay, OVO, Dana, LinkAja, Mobile Banking)</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-2xl font-black text-white tracking-widest mb-1">{selectedMethod.account_number}</p>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{selectedMethod.bank_name} - A/N {selectedMethod.account_holder}</p>
                        </>
                    )}
                </div>
              )}
            </div>
            <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-left border-dashed">
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Upload Bukti (Opsional)</p>
               <div className="flex items-center gap-3 text-slate-400 hover:text-indigo-400 cursor-pointer transition-colors group">
                  <div className="p-2 bg-indigo-500/10 rounded-lg group-hover:bg-indigo-500/20 transition-colors">
                    <ImageIcon size={20} />
                  </div>
                  <span className="text-sm font-bold tracking-tight">Klik untuk pilih gambar bukti transfer...</span>
               </div>
            </div>
            <button
               onClick={() => { setStep(1); setAmount(""); setMethod(""); }}
               className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg py-5 rounded-2xl shadow-2xl shadow-indigo-900/40 transition-all"
            >
               SELESAI
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
