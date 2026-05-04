import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { 
  History as HistoryIcon, 
  Search, 
  Calendar, 
  Download, 
  Eye,
  Filter,
  ArrowRight,
  Receipt as ReceiptIcon
} from "lucide-react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import { Transaction } from "../types";
import { motion } from "motion/react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import jsPDF from "jspdf";
import { Receipt } from "../components/Receipt";

export default function History() {
  const { profile, isAdmin } = useAuth();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  useEffect(() => {
    if (!profile?.uid) return;
    
    const q = query(
      collection(db, "transactions"),
      where("userId", "==", profile.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const trx = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      // Sort client-side to avoid complex indexes
      const sortedTrx = trx.sort((a, b) => {
        const timeA = a.createdAt?.toDate?.()?.getTime() || 0;
        const timeB = b.createdAt?.toDate?.()?.getTime() || 0;
        return timeB - timeA;
      });
      setTransactions(sortedTrx);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile?.uid]);

  if (isAdmin) {
    return <Navigate to="/admin" />;
  }

  const filteredTransactions = transactions.filter(t => 
    t.productName.toLowerCase().includes(search.toLowerCase()) ||
    t.targetAccount.includes(search) ||
    t.refId.toLowerCase().includes(search.toLowerCase())
  );

  const downloadInvoice = async (trx: Transaction) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("FORSDIPAY INVOICE", 20, 20);
    doc.setFontSize(12);
    doc.text(`Ref ID: ${trx.refId}`, 20, 35);
    doc.text(`Tanggal: ${format(trx.createdAt.toDate(), "d PPP p", { locale: id })}`, 20, 45);
    doc.text(`Produk: ${trx.productName}`, 20, 60);
    doc.text(`Target: ${trx.targetAccount}`, 20, 70);
    doc.text(`Status: ${trx.status.toUpperCase()}`, 20, 80);
    doc.text(`SN: ${trx.sn || "-"}`, 20, 90);
    doc.line(20, 100, 190, 100);
    doc.text(`Total Bayar: Rp ${trx.totalPrice.toLocaleString("id-ID")}`, 20, 110);
    doc.text("Terima kasih telah menggunakan Forsdipay!", 20, 130);
    doc.save(`invoice-${trx.refId}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-2xl">
             <HistoryIcon size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Riwayat Transaksi</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Laporan aktivitas Anda</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <div className="relative">
             <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
             <input 
               type="text" 
               placeholder="Cari transaksi..."
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="pl-11 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all w-64 font-medium"
             />
           </div>
           <button className="p-2.5 glass bg-white/5 text-slate-400 hover:text-white rounded-xl transition-all">
             <Filter size={18} />
           </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-6 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Waktu</th>
                <th className="px-6 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Produk & Target</th>
                <th className="px-6 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Total</th>
                <th className="px-6 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                   <td colSpan={5} className="px-6 py-20 text-center text-slate-500 font-medium">Memuat data...</td>
                </tr>
              ) : filteredTransactions.length > 0 ? filteredTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-white">{format(trx.createdAt?.toDate?.() || new Date(), "d MMM yyyy")}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{format(trx.createdAt?.toDate?.() || new Date(), "HH:mm")}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{trx.productName}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{trx.targetAccount}</p>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                      trx.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                      trx.status === 'failed' ? 'bg-rose-500/10 text-rose-400' :
                      'bg-amber-500/10 text-amber-500'
                    }`}>
                      {trx.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <p className="text-sm font-mono font-bold text-white">Rp {trx.totalPrice.toLocaleString("id-ID")}</p>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2">
                       <button 
                         onClick={() => {
                           setSelectedTrx(trx);
                           setIsReceiptOpen(true);
                         }}
                         className="p-2.5 glass bg-white/5 text-slate-400 hover:text-emerald-400 hover:bg-white/10 rounded-lg transition-all"
                         title="Lihat Struk"
                       >
                         <ReceiptIcon size={18} />
                       </button>
                       <button 
                         onClick={() => downloadInvoice(trx)}
                         className="p-2.5 glass bg-white/5 text-slate-400 hover:text-indigo-400 hover:bg-white/10 rounded-lg transition-all"
                         title="Download Invoice"
                       >
                         <Download size={18} />
                       </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan={5} className="px-6 py-20 text-center text-slate-500 font-medium">Transaksi tidak ditemukan</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Receipt 
        transaction={selectedTrx} 
        isOpen={isReceiptOpen} 
        onClose={() => setIsReceiptOpen(false)} 
      />
    </div>
  );
}
