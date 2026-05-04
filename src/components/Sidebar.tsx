import React from "react";
import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, 
  Smartphone, 
  History, 
  Wallet, 
  Users, 
  Settings, 
  ShieldCheck,
  LogOut,
  Package,
  CreditCard,
  QrCode,
  HelpCircle,
  MessageSquareHeart
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";
import { cn } from "../lib/utils";
import { Logo } from "./Logo";

const Sidebar = () => {
  const { isAdmin, isSuperAdmin } = useAuth();

  const handleLogout = () => {
    supabase.auth.signOut();
  };

  const menuItems = [
    { title: "Dashboard", icon: LayoutDashboard, path: "/" },
    { title: "Transaksi", icon: Smartphone, path: "/transaction" },
    { title: "Riwayat", icon: History, path: "/history" },
    { title: "Top Up", icon: Wallet, path: "/topup" },
    { title: "Pengaturan", icon: Settings, path: "/settings" },
    { title: "Syarat & Ketentuan", icon: ShieldCheck, path: "/terms" },
    { title: "FAQ", icon: HelpCircle, path: "/faq" },
  ];

  const adminItems = [
    { title: "Admin Panel", icon: ShieldCheck, path: "/admin" },
    { title: "Produk", icon: Package, path: "/admin/products" },
    { title: "Rekening Bank", icon: CreditCard, path: "/admin/payment-methods" },
    { title: "QRIS Pembayaran", icon: QrCode, path: "/admin/qris" },
    { title: "Chat Logs", icon: MessageSquareHeart, path: "/admin/chat-logs" },
    { title: "User & Mitra", icon: Users, path: "/admin/users" },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 glass h-[calc(100vh-2rem)] fixed left-4 top-4 z-20 overflow-hidden">
      <div className="p-8">
        <Logo showText />
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-2">Fintech Solution</p>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {!isAdmin && (
          <>
            <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Menu Utama</p>
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300",
                    isActive 
                      ? "bg-white/10 text-white border border-white/10 shadow-xl" 
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  )
                }
              >
                <item.icon size={18} />
                {item.title}
              </NavLink>
            ))}
          </>
        )}

        {isAdmin && (
          <>
            <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-8 mb-4">Administration</p>
            {adminItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300",
                    isActive 
                      ? "bg-white/10 text-white border border-white/10 shadow-xl" 
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  )
                }
              >
                <item.icon size={18} />
                {item.title}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
