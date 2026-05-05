import React, { useState, useEffect } from "react";
import { 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  Activity,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { Link } from "react-router-dom";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    todayTransactions: 0,
    todaySuccess: 0,
    todayFailed: 0,
    dailyProfit: 0,
    monthlyProfit: 0,
    totalProfit: 0,
    pendingTopups: 0
  });
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayIso = today.toISOString();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

      try {
        // 1. Transactions Today
        const { data: todayTrx } = await supabase
          .from('transactions')
          .select('status')
          .gte('created_at', todayIso);
        
        const todayStats = {
          total: todayTrx?.length || 0,
          success: todayTrx?.filter(t => t.status === 'success' || t.status === 'sukses').length || 0,
          failed: todayTrx?.filter(t => t.status === 'failed' || t.status === 'gagal').length || 0,
        };

        // 2. Profit Stats
        const { data: dailyProfits } = await supabase
          .from('profit_logs')
          .select('profit')
          .gte('created_at', todayIso);
        
        const dailyProfitTotal = dailyProfits?.reduce((acc, curr) => acc + (curr.profit || 0), 0) || 0;

        const { data: monthlyProfits } = await supabase
          .from('profit_logs')
          .select('profit')
          .gte('created_at', startOfMonth);
        
        const monthlyProfitTotal = monthlyProfits?.reduce((acc, curr) => acc + (curr.profit || 0), 0) || 0;

        // 3. Pending Topups
        const { count: pendingTopupsCount } = await supabase
          .from('topups')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');

        setStats({
          todayTransactions: todayStats.total,
          todaySuccess: todayStats.success,
          todayFailed: todayStats.failed,
          dailyProfit: dailyProfitTotal,
          monthlyProfit: monthlyProfitTotal,
          totalProfit: monthlyProfitTotal,
          pendingTopups: pendingTopupsCount || 0
        });

        // 4. Top Products
        const { data: topData } = await supabase
          .from('transactions')
          .select('category, product_name')
          .eq('status', 'success')
          .limit(100);
        
        if (topData) {
          const counts: any = {};
          topData.forEach(t => {
            counts[t.category] = (counts[t.category] || 0) + 1;
          });
          const mappedPie = Object.entries(counts).map(([name, value]) => ({ name, value: value as number }));
          setTopProducts(mappedPie.slice(0, 4));
        }

        // 5. Recent
        const { data: recent } = await supabase
          .from('transactions')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5);
        
        if (recent) setRecentActivities(recent);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    const channel = supabase
      .channel('admin-dashboard-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'topups' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profit_logs' }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const statCards = [
    { label: "Trx Hari Ini", value: stats.todayTransactions, icon: Activity, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Profit Hari Ini", value: `Rp ${stats.dailyProfit.toLocaleString()}`, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
    { label: "Profit Bulan Ini", value: `Rp ${stats.monthlyProfit.toLocaleString()}`, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Top Up Pending", value: stats.pendingTopups, icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
  ];

  const chartData = [
    { name: 'Sukses', value: stats.todaySuccess, color: '#10B981' },
    { name: 'Gagal', value: stats.todayFailed, color: '#EF4444' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Activity className="text-brand-primary animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Analytics Overview</h2>
        <p className="text-gray-500 font-medium tracking-tight">Monitoring dashboard Forsdipay</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${card.bg} ${card.color}`}>
              <card.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">{card.label}</p>
              <h4 className="text-xl font-bold text-gray-900">{card.value}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
           <h3 className="font-bold text-gray-900 mb-6">Status Transaksi Hari Ini</h3>
           <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                   <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                   <Tooltip cursor={{ fill: '#F5F5F5' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                   <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                     {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.color} />
                     ))}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
           <h3 className="font-bold text-gray-900 mb-6">Kategori Terpopuler</h3>
           <div className="h-64 w-full">
             {topProducts.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={topProducts}
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                   >
                     {topProducts.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={['#0066FF', '#10B981', '#F59E0B', '#EF4444'][index % 4]} />
                     ))}
                   </Pie>
                   <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
             ) : (
               <div className="h-full flex items-center justify-center text-gray-400 text-sm">Tidak ada data</div>
             )}
           </div>
           <div className="grid grid-cols-2 gap-2 mt-4">
              {topProducts.map((d, index) => (
                <div key={d.name} className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#0066FF', '#10B981', '#F59E0B', '#EF4444'][index % 4] }}></div>
                   <span className="text-xs font-bold text-gray-500">{d.name}</span>
                </div>
              ))}
           </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-50">
            <h3 className="font-bold text-gray-900">Aktivitas Terbaru</h3>
            <Activity className="text-brand-primary animate-pulse" size={18} />
          </div>
          <div className="divide-y divide-gray-50">
            {recentActivities.map((act) => (
              <div key={act.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                      <ShoppingCart size={18} />
                   </div>
                   <div>
                     <p className="text-sm font-bold text-gray-900">{act.product_name}</p>
                     <p className="text-xs text-gray-400 font-medium">By {act.user_id?.substring(0, 8)}</p>
                   </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-brand-primary">Rp {act.total_price?.toLocaleString()}</p>
                  <p className={`text-[10px] uppercase font-bold ${act.status === 'success' ? 'text-green-500' : act.status === 'failed' ? 'text-red-500' : 'text-orange-500'}`}>{act.status}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/admin/transactions" className="block w-full py-4 bg-gray-50 text-center text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all">
             Lihat Semua Log Transaksi
          </Link>
        </section>

        <section className="bg-brand-primary rounded-[32px] p-8 text-white flex flex-col justify-between shadow-xl shadow-brand-primary/20">
           <div>
             <h3 className="text-2xl font-bold mb-2">Perlu Verifikasi</h3>
             <p className="opacity-80 font-medium mb-6">Pesan top up baru menunggu persetujuan Anda.</p>
             <div className="text-5xl font-bold mb-8">{stats.pendingTopups}</div>
           </div>
           <Link to="/admin/transactions" className="flex items-center justify-between bg-white text-brand-primary p-4 rounded-2xl font-bold hover:scale-105 transition-all">
              Buka Verifikasi
              <ArrowUpRight size={20} />
           </Link>
        </section>
      </div>
    </div>
  );
}
