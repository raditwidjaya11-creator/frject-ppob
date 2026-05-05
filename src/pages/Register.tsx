import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { UserPlus, Lock, Mail, User, Phone, CheckCircle2 } from "lucide-react";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      const user = authData.user;
      if (!user) throw new Error("User creation failed");

      // Determine role based on admin code
      const role = adminCode.trim() === "ADMIN123" ? "admin" : "user";

      // Create user profile
      const userProfile = {
        uid: user.id,
        email: user.email,
        display_name: name,
        phone_number: phone,
        role: role,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_active: true,
        referral_code: Math.random().toString(36).substring(2, 8).toUpperCase()
      };

      const { error: profileError } = await supabase.from('profiles').insert([userProfile]);
      if (profileError) throw profileError;

      // Initialize balance
      const { error: balanceError } = await supabase.from('balances').insert([{
        user_id: user.id,
        amount: 0,
        currency: "IDR",
        updated_at: new Date().toISOString()
      }]);
      if (balanceError) throw balanceError;

      navigate("/");
    } catch (err: any) {
      setError(err.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-bg p-4 py-12 relative overflow-hidden">
      <div className="mesh-bg"></div>
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 group">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center font-black text-white text-3xl mx-auto mb-4 shadow-2xl shadow-indigo-600/40 group-hover:scale-110 transition-transform duration-500">F</div>
          <h1 className="text-3xl font-black text-white mb-2 tracking-tighter">Bergabunglah</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Mulai platform fintech Anda sendiri</p>
        </div>

        <div className="glass-card p-10">
          <form onSubmit={handleRegister} className="space-y-5">
            {error && (
              <div className="p-4 bg-rose-500/10 text-rose-400 text-xs rounded-xl border border-rose-500/20 font-black uppercase tracking-widest">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="08123456789"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1 ml-1">Admin Code (Optional)</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold"
                  placeholder="Enter code for admin access"
                />
              </div>
            </div>

            <div className="bg-indigo-500/10 p-4 rounded-2xl flex gap-3 items-start border border-indigo-500/20">
               <CheckCircle2 size={16} className="text-indigo-400 mt-0.5 shrink-0" />
               <p className="text-[10px] text-slate-400 font-bold leading-relaxed">
                 Dengan mendaftar, Anda menyetujui <Link to="/terms" className="text-indigo-400 underline">Syarat & Ketentuan</Link> forsdigpay.
               </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-2xl shadow-indigo-900/40 transition-all active:scale-95 disabled:opacity-50"
            >
              <UserPlus size={20} />
              {loading ? "CREATING ACCOUNT..." : "BUAT AKUN BISNIS"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-500 font-bold uppercase tracking-widest">
            Sudah punya akun?{" "}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
