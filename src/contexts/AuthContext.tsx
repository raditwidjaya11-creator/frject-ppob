import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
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
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Listen to profile changes
        const profileUnsub = onSnapshot(doc(db, "users", firebaseUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          }
        });

        // Listen to balance changes
        const balanceUnsub = onSnapshot(doc(db, "balances", firebaseUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setBalance(docSnap.data() as Balance);
          }
        });

        setLoading(false);
        return () => {
          profileUnsub();
          balanceUnsub();
        };
      } else {
        setProfile(null);
        setBalance(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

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
