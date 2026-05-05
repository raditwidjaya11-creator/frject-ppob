import React from 'react';
import { AlertCircle } from 'lucide-react';

export function ConfigWarning() {
  const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_URL.includes('placeholder');
  
  if (isSupabaseConfigured) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-xl px-4 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="bg-rose-500/10 border border-rose-500/20 backdrop-blur-md p-4 rounded-2xl flex items-center gap-4 text-rose-400">
        <div className="p-2 bg-rose-500/20 rounded-xl">
          <AlertCircle size={20} />
        </div>
        <div className="flex-1">
          <p className="text-xs font-black uppercase tracking-widest mb-0.5">Configuration Required</p>
          <p className="text-[10px] font-bold opacity-80 leading-relaxed">
            Supabase keys are missing. Please add <code className="bg-rose-500/20 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="bg-rose-500/20 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to your Project Secrets or environment variables to enable database features.
          </p>
        </div>
        <button 
          onClick={(e) => { e.currentTarget.parentElement?.parentElement?.remove(); }}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-500 hover:text-white"
        >
          <AlertCircle size={16} className="rotate-45" />
        </button>
      </div>
    </div>
  );
}
