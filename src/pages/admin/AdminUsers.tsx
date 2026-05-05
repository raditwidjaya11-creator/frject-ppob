import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { UserProfile, Topup } from "../../types";
import { Search, UserCircle, Check, X, Wallet, ShieldCheck, Mail, Phone } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [topups, setTopups] = useState<Topup[]>([]);
  const [tab, setTab] = useState("users");
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    const { data } = await supabase.from('profiles').select('*');
    if (data) setUsers(data as any[]);
  };

  const fetchTopups = async () => {
    const { data } = await supabase.from('topups').select('*').order('created_at', { ascending: false });
    if (data) setTopups(data as any[]);
  };

  useEffect(() => {
    fetchUsers();
    fetchTopups();

    const usersChannel = supabase
      .channel('admin-users-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchUsers();
      })
      .subscribe();

    const topupsChannel = supabase
      .channel('admin-topups-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'topups' }, () => {
        fetchTopups();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(usersChannel);
      supabase.removeChannel(topupsChannel);
    };
  }, []);

  const handleApproveTopup = async (topup: Topup) => {
    if (!topup.id || topup.status !== "pending") return;
    try {
      // 1. Update topup status
      const { error: topupError } = await supabase
        .from('topups')
        .update({ status: "approved" })
        .eq('id', topup.id);
      
      if (topupError) throw topupError;
      
      // 2. Fetch current balance
      const { data: balanceData, error: fetchError } = await supabase
        .from('balances')
        .select('amount')
        .eq('user_id', topup.user_id)
        .single();
      
      if (fetchError) throw fetchError;

      // 3. Update user balance (simple update for now)
      const { error: balanceError } = await supabase
        .from('balances')
        .update({
          amount: (balanceData?.amount || 0) + topup.amount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', topup.user_id);

      if (balanceError) throw balanceError;

      alert("Top up berhasil disetujui!");
    } catch (err) {
      console.error(err);
      alert("Gagal memproses top up.");
    }
  };

  const handleUpdateRole = async (uid: string, role: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('uid', uid);
      
      if (error) throw error;
      alert("Role user berhasil diupdate.");
    } catch (err) {
      console.error(err);
      alert("Gagal update role.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(search.toLowerCase()) || 
    u.display_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-2 p-1 bg-white border border-gray-100 rounded-2xl">
           <button 
             onClick={() => setTab("users")}
             className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === "users" ? "bg-brand-primary text-white" : "text-gray-400 hover:text-gray-700"}`}
           >
             Pengguna
           </button>
           <button 
             onClick={() => setTab("topups")}
             className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === "topups" ? "bg-brand-primary text-white" : "text-gray-400 hover:text-gray-700"}`}
           >
             Verifikasi Top Up
           </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Cari user..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-brand-primary transition-all w-64 shadow-sm"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === "users" ? (
          <motion.div 
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">User Info</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Kontak</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Role</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                   {filteredUsers.map((u) => (
                     <tr key={u.uid} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold">
                               {u.display_name?.charAt(0)}
                            </div>
                            <div>
                               <p className="text-sm font-bold text-gray-900">{u.display_name}</p>
                               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">UID: {u.uid.substring(0, 8)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2 text-gray-500">
                                 <Mail size={12} />
                                 <span className="text-xs font-medium">{u.email}</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-500">
                                 <Phone size={12} />
                                 <span className="text-xs font-medium">{u.phone_number || "-"}</span>
                              </div>
                           </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                           <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                             u.role === 'super_admin' ? 'bg-purple-100 text-purple-600' :
                             u.role === 'admin' ? 'bg-blue-100 text-blue-600' :
                             u.role === 'mitra' ? 'bg-orange-100 text-orange-600' :
                             'bg-gray-100 text-gray-500'
                           }`}>
                             {u.role}
                           </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                           <select 
                             className="text-xs font-bold bg-gray-50 border-none rounded-lg focus:ring-1 focus:ring-brand-primary py-1 px-2"
                             value={u.role}
                             onChange={(e) => handleUpdateRole(u.uid, e.target.value)}
                           >
                             <option value="user">USER</option>
                             <option value="mitra">MITRA</option>
                             <option value="admin">ADMIN</option>
                           </select>
                        </td>
                     </tr>
                   ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="topups"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-4"
          >
            {topups.map((t) => (
              <div key={t.id} className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-2xl ${t.status === 'approved' ? 'bg-green-50 text-green-600' : t.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                    <Wallet size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                       <h4 className="font-bold text-gray-900">Rp {t.amount?.toLocaleString()}</h4>
                       <span className={`text-[10px] font-bold uppercase tracking-widest shrink-0 ${t.status === 'approved' ? 'text-green-600' : 'text-orange-600'}`}>
                          • {t.status}
                       </span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium">Pengguna: {t.user_id}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Metode: {t.payment_method}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {t.status === "pending" && (
                    <>
                      <button 
                        onClick={() => handleApproveTopup(t)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-green-600 transition-all"
                      >
                        <Check size={18} /> Approve
                      </button>
                      <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-gray-100 text-gray-400 px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-50 hover:text-red-500 transition-all">
                        <X size={18} /> Reject
                      </button>
                    </>
                  )}
                  {t.status === "approved" && (
                    <div className="text-green-500 font-bold text-sm bg-green-50 px-4 py-2 rounded-xl border border-green-100 flex items-center gap-2">
                       <Check size={16} /> Berhasil Diverifikasi
                    </div>
                  )}
                </div>
              </div>
            ))}
            {topups.length === 0 && (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center text-gray-400 font-medium">
                 Belum ada permintaan top up.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
