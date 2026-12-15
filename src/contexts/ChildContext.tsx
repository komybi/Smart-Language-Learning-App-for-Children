import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChildProfile, SupportedLanguage } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from './AuthContext';

interface ChildContextValue {
  activeChild: ChildProfile | null;
  children: ChildProfile[];
  loading: boolean;
  setActiveChild: (child: ChildProfile | null) => void;
  refreshChildren: () => Promise<void>;
  addChild: (input: { nickname: string; age_group: ChildProfile['age_group']; avatar: string; preferred_language: SupportedLanguage }) => Promise<{ error?: string; child?: ChildProfile }>;
  updateChild: (id: string, patch: Partial<ChildProfile>) => Promise<{ error?: string }>;
  deleteChild: (id: string) => Promise<{ error?: string }>;
}

const ChildContext = createContext<ChildContextValue | undefined>(undefined);
const ACTIVE_CHILD_KEY = 'littletalk_active_child';
const LOCAL_CHILDREN_KEY = 'littletalk_children';

function makeId() {
  return 'local-' + Math.random().toString(36).slice(2, 10);
}

export function ChildProvider({ children: reactChildren }: { children: React.ReactNode }) {
  const { parent, isConfigured } = useAuth();
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [activeChild, setActiveChildState] = useState<ChildProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const persistActive = async (child: ChildProfile | null) => {
    setActiveChildState(child);
    if (child) await AsyncStorage.setItem(ACTIVE_CHILD_KEY, child.id);
    else await AsyncStorage.removeItem(ACTIVE_CHILD_KEY);
  };

  const refreshChildren = async () => {
    if (!parent) {
      setChildren([]);
      setActiveChildState(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let list: ChildProfile[] = [];
      if (isConfigured) {
        const { data } = await supabase.from('child_profiles').select('*').eq('parent_id', parent.id).order('created_at', { ascending: true });
        list = (data as ChildProfile[]) || [];
      } else {
        const raw = await AsyncStorage.getItem(LOCAL_CHILDREN_KEY);
        list = raw ? (JSON.parse(raw) as ChildProfile[]) : [];
        // only keep this parent's local children
        list = list.filter((c) => c.parent_id === parent.id);
      }
      setChildren(list);
      const savedId = await AsyncStorage.getItem(ACTIVE_CHILD_KEY);
      const found = list.find((c) => c.id === savedId) || list[0] || null;
      setActiveChildState(found);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshChildren(); }, [parent?.id]);

  const saveLocal = async (list: ChildProfile[]) => {
    // merge with other parents' children if any
    const raw = await AsyncStorage.getItem(LOCAL_CHILDREN_KEY);
    const all: ChildProfile[] = raw ? JSON.parse(raw) : [];
    const others = all.filter((c) => c.parent_id !== parent?.id);
    await AsyncStorage.setItem(LOCAL_CHILDREN_KEY, JSON.stringify([...others, ...list]));
  };

  const addChild: ChildContextValue['addChild'] = async (input) => {
    if (!parent) return { error: 'Not signed in' };
    if (isConfigured) {
      const { data, error } = await supabase
        .from('child_profiles')
        .insert({ parent_id: parent.id, ...input, daily_goal_minutes: 10 })
        .select('*')
        .single();
      if (error) return { error: error.message };
      const child = data as ChildProfile;
      const next = [...children, child];
      setChildren(next);
      if (!activeChild) await persistActive(child);
      return { child };
    } else {
      const child: ChildProfile = {
        id: makeId(),
        parent_id: parent.id,
        nickname: input.nickname,
        age_group: input.age_group,
        avatar: input.avatar,
        preferred_language: input.preferred_language,
        daily_goal_minutes: 10,
        created_at: new Date().toISOString(),
      };
      const next = [...children, child];
      setChildren(next);
      await saveLocal(next);
      if (!activeChild) await persistActive(child);
      return { child };
    }
  };

  const updateChild: ChildContextValue['updateChild'] = async (id, patch) => {
    if (isConfigured) {
      const { error } = await supabase.from('child_profiles').update(patch).eq('id', id);
      if (error) return { error: error.message };
    }
    const next = children.map((c) => (c.id === id ? { ...c, ...patch } : c));
    setChildren(next);
    if (!isConfigured) await saveLocal(next);
    if (activeChild?.id === id) setActiveChildState({ ...activeChild, ...patch } as ChildProfile);
    return {};
  };

  const deleteChild: ChildContextValue['deleteChild'] = async (id) => {
    if (isConfigured) {
      const { error } = await supabase.from('child_profiles').delete().eq('id', id);
      if (error) return { error: error.message };
    }
    const next = children.filter((c) => c.id !== id);
    setChildren(next);
    if (!isConfigured) await saveLocal(next);
    if (activeChild?.id === id) await persistActive(next[0] || null);
    return {};
  };

  const value = useMemo(
    () => ({ activeChild, children, loading, setActiveChild: persistActive, refreshChildren, addChild, updateChild, deleteChild }),
    [activeChild, children, loading]
  );

  return <ChildContext.Provider value={value}>{reactChildren}</ChildContext.Provider>;
}

export function useChild() {
  const ctx = useContext(ChildContext);
  if (!ctx) throw new Error('useChild must be used within ChildProvider');
  return ctx;
}
