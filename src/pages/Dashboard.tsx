import React, { useState, useEffect } from "react";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Smartphone, 
  Lightbulb, 
  Gamepad2, 
  Droplet,
  MoreHorizontal,
  ChevronRight,
  Clock,
  LogOut,
  Receipt as ReceiptIcon
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { signOut } from "firebase/auth";
import { collection, query, where, orderBy, limit, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { Transaction } from "../types";
import { Link, Navigate } from "react-router-dom";
import { motion } from "motion/react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Receipt } from "../components/Receipt";

const data = [
  { name: 'Mon', transactions: 400 },
  { name: 'Tue', transactions: 300 },
  { name: 'Wed', transactions: 200 },
  { name: 'Thu', transactions: 278 },
  { name: 'Fri', transactions: 189 },
  { name: 'Sat', transactions: 239 },
  { name: 'Sun', transactions: 349 },
];

export default function Dashboard() {
  const { profile, balance, isAdmin } = useAuth();
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [userStats, setUserStats] = useState({
    totalProfit: 0,
    totalExpenses: 0,
    dailyChange: 0
  });

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  useEffect(() => {
    if (!profile?.uid) return;
    
    // Fetch all user transactions for stats
    const allTrxQuery = query(
      collection(db, "transactions"),
      where("userId", "==", profile.uid),
      where("status", "==", "success")
    );

    const unsubscribeStats = onSnapshot(allTrxQuery, (snapshot) => {
      let profit = 0;
      let expenses = 0;
      snapshot.docs.forEach(doc => {
        const d = doc.data() as Transaction;
        profit += (d.markup || 0);
        expenses += (d.totalPrice || 0);
      });
      setUserStats(prev => ({ ...prev, totalProfit: profit, totalExpenses: expenses }));
    });

    const recentTrxQuery = query(
      collection(db, "transactions"),
      where("userId", "==", profile.uid)
    );

    const unsubscribeRecent = onSnapshot(recentTrxQuery, (snapshot) => {
      const trx = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      // Sort client-side to avoid index error
      const sortedTrx = trx.sort((a, b) => {
        const timeA = a.createdAt?.toDate?.()?.getTime() || 0;
        const timeB = b.createdAt?.toDate?.()?.getTime() || 0;
        return timeB - timeA;
      }).slice(0, 5);
      setRecentTransactions(sortedTrx);
    });

    return () => {
      unsubscribeStats();
      unsubscribeRecent();
    };
  }, [profile?.uid]);

  if (isAdmin) {
    return <Navigate to="/admin" />;
  }

  const isMitra = profile?.role === "mitra";

  const quickActions = [
    { label: "Pulsa", icon: Smartphone, color: "bg-blue-500", path: "/transaction?cat=Pulsa" },
    { label: "PLN", icon: Lightbulb, color: "bg-yellow-500", path: "/transaction?cat=PLN" },
    { label: "Game", icon: Gamepad2, color: "bg-purple-500", path: "/transaction?cat=Games" },
    { label: "PDAM", icon: Droplet, color: "bg-cyan-500", path: "/transaction?cat=PDAM" },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Welcome & Balance */}
      <div className="flex flex-col lg:flex-row gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 glass-card p-8 bg-gradient-to-br from-indigo-600/20 to-purple-600/10 overflow-hidden relative"
        >
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-indigo-300 uppercase tracking-widest mb-2">Total Saldo</p>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 tracking-tight">
                Rp {(balance?.amount || 0).toLocaleString("id-ID")}
              </h2>
            </div>
            <button 
              onClick={handleLogout}
              className="p-3 bg-white/5 hover:bg-rose-500/20 text-white hover:text-rose-400 rounded-xl transition-all border border-white/10 group"
              title="Keluar"
            >
              <LogOut size={20} className="group-hover:scale-110 transition-transform" />
            </button>
          </div>
          <div className="relative z-10">
            <div className="flex flex-wrap gap-4">
              <Link to="/topup" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3.5 rounded-2xl transition-all font-bold shadow-xl shadow-indigo-900/40">
                <ArrowDownLeft size={20} />
                Isi Saldo
              </Link>
              <button className="flex items-center gap-2 bg-white/10 text-white hover:bg-white/20 px-8 py-3.5 rounded-2xl transition-all font-bold border border-white/10">
                Transfer
              </button>
            </div>
          </div>
          {/* Decorative gradients */}
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:w-80 glass-card p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-white">
                {isMitra ? "Total Keuntungan" : "Total Pengeluaran"}
              </h3>
              <MoreHorizontal size={18} className="text-slate-500" />
            </div>
            <div className="space-y-1">
              <h2 className={`text-3xl font-bold ${isMitra ? 'text-emerald-400' : 'text-blue-400'}`}>
                Rp {(isMitra ? userStats.totalProfit : userStats.totalExpenses).toLocaleString("id-ID")}
              </h2>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                Akumulasi transaksi berhasil
              </p>
            </div>
            <div className="h-16 w-full mt-4 opacity-50">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <Area type="monotone" dataKey="transactions" stroke={isMitra ? "#10b981" : "#3b82f6"} fill={isMitra ? "#10b981" : "#3b82f6"} fillOpacity={0.1} />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <section>
        <div className="flex items-center gap-2 mb-4 ml-1">
          <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
          <h3 className="text-lg font-bold text-white tracking-tight">Layanan Populer</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, idx) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.05 }}
            >
              <Link
                to={action.path}
                className="group flex items-center gap-4 p-4 glass-card hover:bg-white/10 hover:scale-[1.02] transition-all"
              >
                <div className={`${action.color}/20 p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                  <action.icon size={20} className={action.color.replace('bg-', 'text-')} />
                </div>
                <span className="text-sm font-bold text-white tracking-tight">{action.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent Activity & Referral */}
      <div className="grid lg:grid-cols-5 gap-8">
        <section className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4 ml-1">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
              <h3 className="text-lg font-bold text-white tracking-tight">Aktivitas Terakhir</h3>
            </div>
            <Link to="/history" className="text-xs font-bold text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors">
              Lihat Semua
            </Link>
          </div>
          <div className="space-y-3">
            {recentTransactions.length > 0 ? recentTransactions.map((trx) => (
              <div 
                key={trx.id} 
                className="glass-card p-4 flex items-center justify-between hover:bg-white/5 transition-colors border-white/5 cursor-pointer group"
                onClick={() => {
                  setSelectedTrx(trx);
                  setIsReceiptOpen(true);
                }}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl bg-white/5 ${trx.status === 'success' ? 'text-emerald-400' : trx.status === 'failed' ? 'text-rose-400' : 'text-amber-400'} group-hover:scale-110 transition-transform`}>
                    <Smartphone size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white mb-0.5 group-hover:text-emerald-400 transition-colors">{trx.productName}</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{trx.targetAccount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-mono font-bold text-white leading-none mb-1">Rp {trx.totalPrice.toLocaleString("id-ID")}</p>
                    <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded ${trx.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : trx.status === 'failed' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-500'}`}>
                      {trx.status}
                    </span>
                  </div>
                  <ReceiptIcon size={16} className="text-slate-600 group-hover:text-emerald-400 transition-colors" />
                </div>
              </div>
            )) : (
              <div className="glass-card p-12 text-center border-dashed border-white/10">
                 <Clock className="mx-auto text-slate-700 mb-2" size={32} />
                 <p className="text-sm text-slate-500 font-medium">Belum ada transaksi</p>
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4 ml-1">
            <div className="w-1.5 h-6 bg-purple-500 rounded-full"></div>
            <h3 className="text-lg font-bold text-white tracking-tight">Referral & Bonus</h3>
          </div>
          <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-700/20 p-8 glass-card border-indigo-500/20">
            <p className="text-indigo-300 text-sm font-medium mb-1">Undang & Raih Cuan</p>
            <h4 className="text-xl font-bold text-white mb-6 leading-tight">Dapatkan komisi dari setiap transaksi mitra Anda.</h4>
            <div className="bg-white/5 rounded-2xl p-4 mb-6 border border-white/10 backdrop-blur-sm">
               <p className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest mb-1">Kode Referral Anda</p>
               <p className="text-2xl font-mono font-black text-white tracking-widest">{profile?.referralCode || "FORSDI-X"}</p>
            </div>
            <button className="w-full bg-white text-indigo-900 font-bold py-4 rounded-xl shadow-2xl hover:scale-[1.02] transition-all active:scale-95">
              Salin Kode Referral
            </button>
          </div>
        </section>
      </div>

      <Receipt 
        transaction={selectedTrx}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
}
