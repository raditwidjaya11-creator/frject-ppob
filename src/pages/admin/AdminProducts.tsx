import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Package, 
  Search, 
  Settings2, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  TrendingUp,
  Tag
} from "lucide-react";
import { Product } from "../../types";
import { supabase } from "../../lib/supabase";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [markup, setMarkup] = useState(500);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('category', { ascending: true });
      
      console.log("DATA PRODUCTS:", data);
      console.log("ERROR:", error);

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const syncWithVendor = async () => {
    setLoading(true);
    try {
      const res = await axios.post("/api/digiflazz/pricelist");
      const mapped = res.data.data.map((p: any) => ({
        vendor_code: p.buyer_sku_code,
        name: p.product_name,
        category: p.category,
        vendor_price: p.price,
        sell_price: p.price + markup,
      }));

      // Batch upsert to Supabase
      const { error } = await supabase
        .from('products')
        .upsert(mapped, { onConflict: 'vendor_code' });
      
      if (error) throw error;
      
      alert("Berhasil sinkronisasi dengan vendor!");
      fetchProducts();
    } catch (err: any) {
      console.error(err);
      alert("Sinkronisasi gagal: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(search.toLowerCase()) || 
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-brand-primary/10 text-brand-primary rounded-2xl">
             <Package size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Katalog Produk</h2>
            <p className="text-sm text-gray-400 font-medium tracking-tight">Kelola rincian harga dan markup produk PPOB</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="relative">
             <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
             <input 
               type="text" 
               placeholder="Cari produk..."
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-brand-primary transition-all w-64 font-medium"
             />
           </div>
           <button 
             onClick={syncWithVendor}
             disabled={loading}
             className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-xl text-sm font-bold hover:bg-brand-primary/90 transition-all disabled:opacity-50"
           >
             <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
             Sync Vendor
           </button>
           <button 
             onClick={fetchProducts}
             className="p-2.5 bg-gray-50 text-gray-400 hover:text-brand-primary hover:bg-brand-primary/5 rounded-xl transition-all"
           >
             <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
           </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <section className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                 <Settings2 size={18} className="text-brand-primary" />
                 <h3 className="font-bold text-gray-900 tracking-tight">Konfigurasi Markup</h3>
              </div>
              <div className="space-y-4">
                 <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-1.5 ml-1">Markup Global (Admin)</label>
                    <div className="relative">
                       <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                       <input 
                         type="number" 
                         value={markup}
                         onChange={(e) => setMarkup(Number(e.target.value))}
                         className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-brand-primary font-bold"
                       />
                    </div>
                 </div>
                 <button className="w-full btn-primary py-3 text-sm flex items-center justify-center gap-2">
                    <CheckCircle size={18} /> Update Semua
                 </button>
                 <p className="text-[10px] text-gray-400 font-medium leading-relaxed bg-gray-50 p-3 rounded-xl">
                   Markup ini akan ditambahkan ke harga dasar Digiflazz sebelum ditampilkan ke user.
                 </p>
              </div>
           </div>

           <div className="bg-gradient-to-br from-brand-primary to-blue-700 p-6 rounded-3xl text-white shadow-lg shadow-brand-primary/20">
              <div className="flex items-center gap-2 mb-3">
                 <Tag size={18} className="opacity-80" />
                 <h3 className="font-bold tracking-tight">Info Vendor</h3>
              </div>
              <p className="text-xl font-bold mb-1">Digiflazz API</p>
              <div className="flex items-center gap-2 mb-4">
                 <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                 <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Online & Connected</span>
              </div>
              <button className="w-full bg-white/20 hover:bg-white/30 py-2.5 rounded-xl text-xs font-bold transition-all underline underline-offset-4 decoration-white/30">
                 Cek Saldo Vendor
              </button>
           </div>
        </section>

        <section className="lg:col-span-3">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Produk</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Kategori</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Harga Dasar</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Harga Jual</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-medium">Memuat data produk...</td></tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-medium">Tidak ada produk ditemukan</td></tr>
                  ) : filteredProducts.map((p) => (
                    <tr key={p.id || p.vendor_code} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-900">{p.name || "-"}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{p.vendor_code || "-"}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                          {p.category || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-medium text-gray-400">Rp {p.vendor_price?.toLocaleString() || 0}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-brand-primary">Rp {p.sell_price?.toLocaleString() || 0}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                         <div className="flex justify-center">
                            {(p.status === "active" || !p.status) ? (
                              <CheckCircle size={18} className="text-green-500" />
                            ) : (
                              <XCircle size={18} className="text-red-400" />
                            )}
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
