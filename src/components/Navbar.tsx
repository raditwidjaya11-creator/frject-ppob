import React from "react";
import { Bell, Search, User, CreditCard } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Logo } from "./Logo";

const Navbar = () => {
  const { profile, balance } = useAuth();

  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-8 mt-4 sticky top-4 z-10">
      <div className="flex items-center md:hidden">
         <Logo className="w-8 h-8" />
      </div>

      <div className="hidden md:flex items-center flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Cari transaksi atau produk..."
            className="w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
          />
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="hidden sm:flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10 glass">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-bold text-white">
            Rp {(balance?.amount || 0).toLocaleString("id-ID")}
          </span>
        </div>

        <button className="relative w-10 h-10 glass flex items-center justify-center text-slate-400 hover:text-white transition-all">
          <Bell size={18} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-slate-900"></span>
        </button>

        <div className="flex items-center gap-3">
          <div className="text-right hidden xs:block">
            <p className="text-sm font-bold text-white leading-tight">{profile?.displayName || "User"}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{profile?.role || "Member"}</p>
          </div>
          <div className="w-10 h-10 rounded-full glass flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-inner">
            <User size={18} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
