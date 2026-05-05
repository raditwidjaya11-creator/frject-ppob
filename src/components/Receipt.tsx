import React, { useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Download, Printer, Share2, CheckCircle2, Copy } from "lucide-react";
import { Transaction } from "../types";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import html2canvas from "html2canvas";
import { Logo } from "./Logo";

interface ReceiptProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const Receipt = ({ transaction, isOpen, onClose }: ReceiptProps) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!transaction) return null;

  const downloadReceipt = async () => {
    if (!receiptRef.current) return;
    try {
      const canvas = await html2canvas(receiptRef.current, {
        backgroundColor: "#0f172a",
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = `receipt-${transaction.ref_id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Failed to download receipt", err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Header controls */}
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h3 className="text-white font-bold tracking-tight">Struk Transaksi</h3>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-full text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
              {/* Receipt Area */}
              <div 
                ref={receiptRef}
                className="bg-white text-slate-900 p-8 rounded-2xl space-y-6 shadow-inner font-mono relative"
              >
                {/* Decorative cut effect edges - top */}
                <div className="absolute top-0 left-0 right-0 h-2 flex gap-1 overflow-hidden -translate-y-1">
                   {[...Array(20)].map((_, i) => (
                     <div key={i} className="w-4 h-4 bg-slate-900 rounded-full shrink-0" />
                   ))}
                </div>

                <div className="text-center space-y-2">
                  <div className="flex justify-center mb-2">
                     <Logo className="w-12 h-12" />
                  </div>
                  <h2 className="text-xl font-black tracking-tighter uppercase">forsdigpay</h2>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Digital Payment Selection</p>
                </div>

                <div className="border-t border-dashed border-slate-300 pt-4 space-y-2">
                  <div className="flex justify-between text-[10px]">
                    <span>WAKTU</span>
                    <span className="font-bold">{format(new Date(transaction.created_at || Date.now()), "dd/MM/yyyy HH:mm:ss")}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span>REF ID</span>
                    <span className="font-bold flex items-center gap-1">
                      {transaction.ref_id}
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-300 pt-4 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500">PRODUK</p>
                    <p className="text-sm font-bold uppercase">{transaction.product_name}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500">NOMOR TUJUAN</p>
                    <p className="text-sm font-bold tracking-widest">{transaction.target_account}</p>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-300 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>HARGA</span>
                    <span className="font-bold text-right">Rp {(transaction.total_price - (transaction.admin_fee || 0)).toLocaleString("id-ID")}</span>
                  </div>
                  {(transaction.admin_fee || 0) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>BIAYA ADMIN</span>
                      <span className="font-bold text-right">Rp {transaction.admin_fee.toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base pt-2 border-t border-slate-100">
                    <span className="font-black">TOTAL</span>
                    <span className="font-black text-right">Rp {transaction.total_price.toLocaleString("id-ID")}</span>
                  </div>
                </div>

                {transaction.sn && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-500 mb-1">SERIAL NUMBER / TOKEN</p>
                    <p className="text-xs font-black break-all text-indigo-600">{transaction.sn}</p>
                  </div>
                )}

                <div className="border-t border-dashed border-slate-300 pt-4 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase border border-emerald-100">
                    <CheckCircle2 size={10} />
                    TRANSAKSI BERHASIL
                  </div>
                  <p className="text-[9px] text-slate-500 mt-4 leading-relaxed font-bold">
                    Simpan struk ini sebagai bukti transaksi yang sah.<br />
                    Terima kasih telah bertransaksi.
                  </p>
                </div>

                {/* Decorative cut effect edges - bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-2 flex gap-1 overflow-hidden translate-y-1">
                   {[...Array(20)].map((_, i) => (
                     <div key={i} className="w-4 h-4 bg-slate-900 rounded-full shrink-0" />
                   ))}
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                <button 
                  onClick={downloadReceipt}
                  className="flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold text-sm transition-all border border-white/5"
                >
                  <Download size={18} />
                  Simpan Foto
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold text-sm transition-all border border-white/5"
                >
                  <Printer size={18} />
                  Cetak
                </button>
                <button 
                  onClick={() => copyToClipboard(transaction.sn || "")}
                  className="col-span-2 flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-900/20"
                >
                  <Copy size={18} />
                  Salin SN / Token
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
