import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Parent } from '@/types';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  parent: Parent | null;
  loading: boolean;
  isConfigured: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshParent: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Demo mode: when Supabase isn't configured, allow a local parent session so the app is usable.
const DEMO_PARENT: Parent = { id: 'demo-parent', user_id: 'demo-user', display_name: 'Parent', created_at: new Date().toISOString() };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoSignedIn, setDemoSignedIn] = useState(false);

  const fetchParent = async (userId: string) => {
    const { data } = await supabase.from('parents').select('*').eq('user_id', userId).maybeSingle();
    setParent((data as Parent) || null);
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) fetchParent(data.session.user.id).finally(() => setLoading(false));
      else setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) fetchParent(newSession.user.id);
      else setParent(null);
    });
    return () => { sub.subscription.unsubscribe(); };
  }, []);

  const signUp = async (email: string, password: string, displayName: string) => {
    if (!isSupabaseConfigured) {
      setDemoSignedIn(true);
      setParent({ ...DEMO_PARENT, display_name: displayName || 'Parent' });
      return {};
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) return { error: error.message };

    // When email confirmation is on, signUp creates the user but returns no session.
    // The database trigger creates the parent row in that case; ask the user to confirm.
    if (!data.session) return { needsConfirmation: true };

    if (data.user?.id) await fetchParent(data.user.id);
    return {};
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      setDemoSignedIn(true);
      setParent(DEMO_PARENT);
      return {};
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    const uid = data.user?.id;
    if (uid) {
      // Self-heal accounts created before the parent-row trigger existed.
      const displayName = data.user?.user_metadata?.display_name || 'Parent';
      await supabase.from('parents').upsert(
        { user_id: uid, display_name: displayName },
        { onConflict: 'user_id' },
      );
      await fetchParent(uid);
    }
    return {};
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) {
      setDemoSignedIn(false);
      setParent(null);
      return;
    }
    await supabase.auth.signOut();
    setParent(null);
  };

  const refreshParent = async () => {
    if (user) await fetchParent(user.id);
  };

  const effectiveParent = isSupabaseConfigured ? parent : (demoSignedIn ? parent : null);
  const effectiveUser = isSupabaseConfigured ? user : (demoSignedIn ? ({ id: 'demo-user' } as User) : null);

  const value = useMemo(
    () => ({ session, user: effectiveUser, parent: effectiveParent, loading, isConfigured: isSupabaseConfigured, signUp, signIn, signOut, refreshParent }),
    [session, effectiveUser, effectiveParent, loading, demoSignedIn]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
