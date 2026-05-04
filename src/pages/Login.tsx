import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { LogIn, Lock, Mail, Eye, EyeOff } from "lucide-react";
import { Logo } from "../components/Logo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (loginError) throw loginError;
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-bg p-4 relative overflow-hidden">
      <div className="mesh-bg"></div>
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10 group flex flex-col items-center">
          <Logo className="w-20 h-20 mb-6 group-hover:scale-110 transition-transform duration-500" />
          <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">forsdigpay</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Fintech Solution Platform</p>
        </div>

        <div className="glass-card p-10">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-4 bg-rose-500/10 text-rose-400 text-xs rounded-xl border border-rose-500/20 font-black uppercase tracking-widest">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Secure Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 rounded-lg bg-white/5 border-white/10 text-indigo-600 focus:ring-indigo-500/50" />
                <span className="text-xs text-slate-500 group-hover:text-slate-300 font-bold transition-colors">Ingat saya</span>
              </label>
              <a href="#" className="text-xs font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest">Lupa password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-2xl shadow-indigo-900/40 transition-all active:scale-95 disabled:opacity-50"
            >
              <LogIn size={20} />
              {loading ? "CONNECTING..." : "MASUK SEKARANG"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-500 font-bold uppercase tracking-widest whitespace-nowrap">
            Belum punya akun?{" "}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Daftar Gratis
            </Link>
          </p>

          <p className="mt-8 text-center text-[10px] text-slate-600 font-bold uppercase tracking-widest">
            Dengan masuk, Anda setuju dengan{" "}
            <Link to="/terms" className="underline hover:text-slate-400 transition-colors">
              Syarat & Ketentuan
            </Link>{" "}
            kami.
          </p>
        </div>
      </div>
    </div>
  );
}
