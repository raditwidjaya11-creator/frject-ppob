import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { UserProfile, Balance } from "../types";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  balance: Balance | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isMitra: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  balance: null,
  loading: true,
  isAdmin: false,
  isSuperAdmin: false,
  isMitra: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check initial session
    const initSession = async () => {
      try {
        // Optional: Check health endpoint to see if environment is set up
        const healthRes = await fetch('/api/health').catch(() => null);
        if (healthRes && healthRes.ok) {
           const health = await healthRes.json();
           if (!health.supabase_configured) {
              console.warn("Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in project secrets.");
           }
        }

        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
        if (!session?.user) {
          setLoading(false);
        }
      } catch (err) {
        console.error('Supabase Auth connection error:', err);
        setLoading(false);
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        setProfile(null);
        setBalance(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    let profileChannel: any = null;
    let balanceChannel: any = null;

    const fetchDataAndSubscribe = async () => {
      setLoading(true);
      try {
        // Get Profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('uid', user.id)
          .single();
        
        if (profileData) {
          setProfile(profileData as UserProfile);
        }

        // Get Balance
        const { data: balanceData } = await supabase
          .from('balances')
          .select('*')
          .eq('user_id', user.id)
          .single();
        
        if (balanceData) {
          setBalance(balanceData as Balance);
        }

        // Real-time subscriptions
        profileChannel = supabase
          .channel(`profile-${user.id}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: `uid=eq.${user.id}` }, payload => {
            setProfile(payload.new as UserProfile);
          })
          .subscribe();

        balanceChannel = supabase
          .channel(`balance-${user.id}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'balances', filter: `user_id=eq.${user.id}` }, payload => {
            setBalance(payload.new as Balance);
          })
          .subscribe();

      } catch (err) {
        console.error('Error in fetchDataAndSubscribe:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDataAndSubscribe();

    return () => {
      if (profileChannel) supabase.removeChannel(profileChannel);
      if (balanceChannel) supabase.removeChannel(balanceChannel);
    };
  }, [user?.id]);

  const value = {
    user,
    profile,
    balance,
    loading,
    isAdmin: profile?.role === "admin" || profile?.role === "super_admin",
    isSuperAdmin: profile?.role === "super_admin",
    isMitra: profile?.role === "mitra",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
