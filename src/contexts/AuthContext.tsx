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
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const newUser = session?.user ?? null;
      setUser(newUser);
      
      if (newUser) {
        fetchProfile(newUser.id);
      } else {
        setProfile(null);
        setBalance(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (uid: string) => {
    try {
      // Get Profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('uid', uid)
        .single();
      
      if (profileData) {
        setProfile(profileData as UserProfile);
      }

      // Get Balance
      const { data: balanceData, error: balanceError } = await supabase
        .from('balances')
        .select('*')
        .eq('userId', uid)
        .single();
      
      if (balanceData) {
        setBalance(balanceData as Balance);
      }

      // Real-time subscriptions
      const profileChannel = supabase
        .channel(`profile-${uid}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: `uid=eq.${uid}` }, payload => {
          setProfile(payload.new as UserProfile);
        })
        .subscribe();

      const balanceChannel = supabase
        .channel(`balance-${uid}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'balances', filter: `userId=eq.${uid}` }, payload => {
          setBalance(payload.new as Balance);
        })
        .subscribe();

      setLoading(false);

      return () => {
        supabase.removeChannel(profileChannel);
        supabase.removeChannel(balanceChannel);
      };
    } catch (err) {
      console.error('Error fetching profile:', err);
      setLoading(false);
    }
  };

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
