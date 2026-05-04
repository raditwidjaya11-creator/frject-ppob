import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { 
  Smartphone, 
  Lightbulb, 
  Gamepad2, 
  Droplet,
  Search,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Target
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";
import { Product, Transaction as TransactionType } from "../types";
import { motion, AnimatePresence } from "motion/react";

export default function Transaction() {
  const { profile, balance, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get("cat") || "Pulsa";
  const [category, setCategory] = useState(initialCat);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [customerNo, setCustomerNo] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const categories = [
    { name: "Pulsa", icon: Smartphone },
    { name: "Data", icon: Smartphone },
    { name: "PLN", icon: Lightbulb },
    { name: "Games", icon: Gamepad2 },
    { name: "PDAM", icon: Droplet },
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  if (isAdmin) {
    return <Navigate to="/admin" />;
  }

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.post("/api/digiflazz/pricelist");
      const mapped = res.data.data.map((p: any) => ({
        code: p.buyer_sku_code,
        name: p.product_name,
        category: p.category,
        brand: p.brand,
        type: p.type,
        basePrice: p.price,
        adminMarkup: 500, // Default admin markup
        status: p.buyer_product_status && p.seller_product_status ? "active" : "inactive"
      }));
      setProducts(mapped);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat produk.");
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.category.toLowerCase().includes(category.toLowerCase()) &&
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    p.status === "active"
  );

  const handleTransaction = async () => {
    if (!selectedProduct || !customerNo) return;
    if (!profile?.uid) return;

    const totalPrice = selectedProduct.basePrice + selectedProduct.adminMarkup + (profile.markup || 0);
    
    if ((balance?.amount || 0) < totalPrice) {
      setError("Saldo tidak cukup.");
      return;
    }

    setLoading(true);
    setError("");
    const refId = `FORS-${Date.now()}`;

    try {
      // 1. Send to Digiflazz via proxy
      const res = await axios.post("/api/digiflazz/transaction", {
        sku: selectedProduct.code,
        customer_no: customerNo,
        ref_id: refId
      });

      const responseData = res.data.data;

      // 2. Log to Supabase
      const trxData: any = {
        userId: profile.uid,
        productId: selectedProduct.code,
        productName: selectedProduct.name,
        category: selectedProduct.category,
        targetAccount: customerNo,
        basePrice: selectedProduct.basePrice,
        adminFee: selectedProduct.adminMarkup,
        markup: profile.markup || 0,
        totalPrice: totalPrice,
        status: responseData.status === "Gagal" ? "failed" : "pending",
        refId: refId,
        vendorRef: responseData.sn || "",
        sn: responseData.sn || "",
        message: responseData.message || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const { error: trxError } = await supabase.from('transactions').insert([trxData]);
      if (trxError) throw trxError;

      // 3. Deduct Balance if pending/success
      if (responseData.status !== "Gagal") {
        // Use RPC for atomic decrement if available, or simple update
        const { error: balanceError } = await supabase
          .from('balances')
          .update({ 
            amount: (balance?.amount || 0) - totalPrice,
            updatedAt: new Date().toISOString()
          })
          .eq('userId', profile.uid);
        
        if (balanceError) throw balanceError;
        setSuccess(true);
      } else {
        setError(responseData.message || "Transaksi gagal dari vendor.");
      }

    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan sistem.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex items-center gap-3 glass p-1.5 w-fit mx-auto sticky top-24 z-10">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => { setCategory(cat.name); setSelectedProduct(null); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 ${
              category === cat.name 
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-500" 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <cat.icon size={14} />
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-8 items-start">
        {/* Form Selection */}
        <section className="lg:col-span-3 space-y-6">
          <div className="glass-card p-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
              <h3 className="text-xl font-bold text-white tracking-tight">Detail Pemesanan</h3>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Nomor / ID Pelanggan</label>
                <div className="relative">
                  <Target className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="text"
                    value={customerNo}
                    onChange={(e) => setCustomerNo(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                    placeholder="0812xxxxxx atau ID Pelanggan"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Pilih Nominal / Produk</label>
                <div className="relative mb-4">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                    placeholder="Cari produk (contoh: 5000, 100k...)"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {loading && products.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-slate-500 text-sm font-medium">Memuat daftar produk...</div>
                  ) : filteredProducts.length > 0 ? filteredProducts.map((p) => (
                    <div
                      key={p.code}
                      onClick={() => setSelectedProduct(p)}
                      className={`p-5 rounded-2xl border transition-all duration-300 group ${
                        selectedProduct?.code === p.code 
                          ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10" 
                          : "border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-sm font-bold transition-colors ${selectedProduct?.code === p.code ? "text-white" : "text-slate-300 group-hover:text-white"}`}>{p.name}</span>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${selectedProduct?.code === p.code ? "border-indigo-500 bg-indigo-500" : "border-slate-700"}`}>
                           {selectedProduct?.code === p.code && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{p.brand}</span>
                        <span className="text-sm font-mono font-bold text-indigo-400">
                          Rp {(p.basePrice + p.adminMarkup + (profile?.markup || 0)).toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-full text-center py-12 text-slate-500 text-sm font-medium">Produk tidak tersedia saat ini</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Confirmation & Summary */}
        <section className="lg:col-span-2 space-y-6 sticky top-40">
          <div className="glass-card p-8">
            <h3 className="text-xl font-bold text-white mb-8 tracking-tight">Ringkasan Pembayaran</h3>
            
            <AnimatePresence mode="wait">
              {!selectedProduct ? (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="text-center py-16"
                >
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CreditCard className="text-slate-600" size={32} />
                    </div>
                    <p className="text-sm text-slate-500 font-medium">Pilih produk di sebelah kiri<br/>untuk melihat rincian pembayaran.</p>
                </motion.div>
              ) : success ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }} 
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8 space-y-6"
                >
                  <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 border border-emerald-500/30">
                     <CheckCircle2 size={40} />
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-white mb-2">Pemesanan Sukses!</h4>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Pesanan Anda sedang diproses. Silakan cek menu riwayat secara berkala.</p>
                  </div>
                  <button
                    onClick={() => { setSuccess(false); setSelectedProduct(null); setCustomerNo(""); }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl shadow-xl shadow-indigo-600/20 transition-all"
                  >
                    Transaksi Baru
                  </button>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="space-y-4 pb-6 border-b border-white/5">
                    <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Produk</span>
                      <span className="text-sm font-bold text-white">{selectedProduct.name}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Target</p>
                        <p className="text-sm font-bold text-white truncate">{customerNo || "-"}</p>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Biaya</p>
                        <p className="text-sm font-bold text-white">Rp {(selectedProduct.adminMarkup + (profile?.markup || 0)).toLocaleString("id-ID")}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center py-4 bg-indigo-500/10 px-6 rounded-2xl border border-indigo-500/20">
                    <span className="text-white font-bold tracking-tight">Total Bayar</span>
                    <span className="text-2xl font-mono font-black text-white">
                      Rp {(selectedProduct.basePrice + selectedProduct.adminMarkup + (profile?.markup || 0)).toLocaleString("id-ID")}
                    </span>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-500/10 text-rose-400 text-xs rounded-xl flex gap-3 items-center font-bold border border-rose-500/20">
                      <AlertCircle size={16} />
                      {error}
                    </div>
                  )}

                  <button
                    disabled={loading || !customerNo}
                    onClick={handleTransaction}
                    className="w-full glass bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg py-5 rounded-2xl shadow-2xl shadow-indigo-900/40 flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:grayscale"
                  >
                    {loading ? "MEMPROSES..." : "KONFIRMASI SEKARANG"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-center gap-2 opacity-30">
               <div className="w-8 h-[1px] bg-white"></div>
               <p className="text-[8px] text-white font-black uppercase tracking-[0.2em]">Secured by Forsdipay</p>
               <div className="w-8 h-[1px] bg-white"></div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
