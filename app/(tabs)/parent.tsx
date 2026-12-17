import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useChild } from '@/contexts/ChildContext';
import { LANGUAGES } from '@/constants/languages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SupportedLanguage } from '@/types';

export default function ParentDashboard() {
  const { colors } = useTheme();
  const { parent, signOut } = useAuth();
  const { children, deleteChild, updateChild, refreshChildren } = useChild();
  const [stats, setStats] = useState<Record<string, any>>({});
  const [settings, setSettings] = useState<Record<string, any>>({});

  useEffect(() => {
    (async () => {
      const s: Record<string, any> = {};
      const cfg: Record<string, any> = {};
      for (const c of children) {
        const raw = await AsyncStorage.getItem(`lt_progress_${c.id}`);
        s[c.id] = raw ? JSON.parse(raw) : { stars: 0, completedLessons: [], minutes: 0, streak: 1 };
        const rawCfg = await AsyncStorage.getItem(`lt_settings_${c.id}`);
        cfg[c.id] = rawCfg ? JSON.parse(rawCfg) : { daily_limit_minutes: c.daily_goal_minutes || 10, ai_chat_enabled: true, voice_enabled: true, allowed_languages: ['en', 'am', 'om'] };
      }
      setStats(s);
      setSettings(cfg);
    })();
  }, [children]);

  const saveSettings = async (childId: string, next: any) => {
    setSettings((prev) => ({ ...prev, [childId]: next }));
    await AsyncStorage.setItem(`lt_settings_${childId}`, JSON.stringify(next));
    if (next.daily_limit_minutes) {
      await updateChild(childId, { daily_goal_minutes: next.daily_limit_minutes } as any);
    }
  };

  const toggleLang = (childId: string, lang: SupportedLanguage) => {
    const cur = settings[childId] || { allowed_languages: ['en', 'am', 'om'] };
    const has = cur.allowed_languages.includes(lang);
    const nextLangs = has ? cur.allowed_languages.filter((l: string) => l !== lang) : [...cur.allowed_languages, lang];
    if (nextLangs.length === 0) return; // must allow at least one
    saveSettings(childId, { ...cur, allowed_languages: nextLangs });
  };

  const onDelete = (childId: string, nickname: string) => {
    Alert.alert('Delete profile', `Delete ${nickname}'s profile and local progress from this device? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(`lt_progress_${childId}`);
          await AsyncStorage.removeItem(`lt_settings_${childId}`);
          await AsyncStorage.removeItem(`lt_chat_${childId}_en`);
          await AsyncStorage.removeItem(`lt_chat_${childId}_am`);
          await AsyncStorage.removeItem(`lt_chat_${childId}_om`);
          const res = await deleteChild(childId);
          if (res.error) Alert.alert('Error', res.error);
          else refreshChildren();
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Parent Dashboard</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Manage profiles, safety, and learning progress.</Text>

        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>Signed in as</Text>
          <Text style={{ color: colors.textMuted, marginTop: 4 }}>{parent?.display_name || 'Parent'} {parent?.id === 'demo-parent' ? '(Demo mode)' : ''}</Text>
          <Text style={{ color: colors.textMuted, marginTop: 8, lineHeight: 20, fontSize: 13 }}>
            Privacy note: LittleTalk AI stores learning progress and profile settings. Voice recordings are used for transcription/practice and should not be kept longer than needed. You can delete a child profile and local data here.
          </Text>
        </Card>

        <SectionTitle title="Children" subtitle={`${children.length} profile(s)`} />
        {children.length === 0 ? (
          <Card>
            <Text style={{ color: colors.textMuted, textAlign: 'center' }}>No child profiles yet.</Text>
          </Card>
        ) : (
          children.map((child) => {
            const p = stats[child.id] || {};
            const cfg = settings[child.id] || { daily_limit_minutes: 10, ai_chat_enabled: true, voice_enabled: true, allowed_languages: ['en', 'am', 'om'] };
            return (
              <Card key={child.id} style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                  <Text style={{ fontSize: 36, marginRight: 10 }}>{child.avatar}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{child.nickname}</Text>
                    <Text style={{ color: colors.textMuted, marginTop: 2 }}>Age {child.age_group} ? {child.preferred_language.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.metricsRow}>
                  <Metric label="Stars" value={p.stars || 0} colors={colors} />
                  <Metric label="Lessons" value={(p.completedLessons || []).length} colors={colors} />
                  <Metric label="Minutes" value={p.minutes || 0} colors={colors} />
                </View>

                <Text style={[styles.sectionLabel, { color: colors.text }]}>Allowed languages</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  {LANGUAGES.map((l) => {
                    const on = (cfg.allowed_languages || []).includes(l.code);
                    return (
                      <TouchableOpacity key={l.code} onPress={() => toggleLang(child.id, l.code)} style={[styles.langPill, { backgroundColor: on ? colors.primarySoft : colors.surfaceAlt, borderColor: on ? colors.primary : colors.border }]}>
                        <Text style={{ color: on ? colors.primary : colors.textMuted, fontWeight: '700', fontSize: 12 }}>{l.flag} {l.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <SettingRow label="AI chat enabled" value={!!cfg.ai_chat_enabled} onValueChange={(v: boolean) => saveSettings(child.id, { ...cfg, ai_chat_enabled: v })} colors={colors} />
                <SettingRow label="Voice practice enabled" value={!!cfg.voice_enabled} onValueChange={(v: boolean) => saveSettings(child.id, { ...cfg, voice_enabled: v })} colors={colors} />

                <Text style={[styles.sectionLabel, { color: colors.text, marginTop: 10 }]}>Daily limit (minutes)</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <TextInput
                    value={String(cfg.daily_limit_minutes ?? 10)}
                    onChangeText={(t) => {
                      const n = parseInt(t.replace(/[^0-9]/g, ''), 10);
                      saveSettings(child.id, { ...cfg, daily_limit_minutes: Number.isFinite(n) ? Math.max(1, Math.min(120, n)) : 10 });
                    }}
                    keyboardType="number-pad"
                    style={[styles.limitInput, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
                  />
                  <Text style={{ color: colors.textMuted, flex: 1 }}>Recommended: 10?20 minutes/day for young learners.</Text>
                </View>

                <View style={{ flexDirection: 'row', marginTop: 14, gap: 10 }}>
                  <TouchableOpacity onPress={() => onDelete(child.id, child.nickname)} style={[styles.dangerBtn, { borderColor: colors.danger }]}>
                    <Text style={{ color: colors.danger, fontWeight: '800' }}>Delete profile</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        )}

        <PrimaryButton title="Add child profile" onPress={() => router.push('/(auth)/child-setup')} style={{ marginTop: 4 }} />
        <PrimaryButton title="Settings" onPress={() => router.push('/(tabs)/settings')} variant="outline" style={{ marginTop: 10 }} />
        <PrimaryButton
          title="Sign out"
          variant="ghost"
          style={{ marginTop: 10 }}
          onPress={() => {
            Alert.alert('Sign out', 'Sign out of the parent account?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/welcome'); } },
            ]);
          }}
        />
      </ScrollView>
    </Screen>
  );
}

function Metric({ label, value, colors }: any) {
  return (
    <View style={[styles.metric, { backgroundColor: colors.surfaceAlt }]}>
      <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function SettingRow({ label, value, onValueChange, colors }: any) {
  return (
    <View style={styles.settingRow}>
      <Text style={{ color: colors.text, fontWeight: '600', flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: colors.primary, false: '#D0D0D0' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', marginTop: 4 },
  sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  metricsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  metric: { flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  sectionLabel: { fontSize: 14, fontWeight: '800', marginBottom: 8 },
  langPill: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  limitInput: { width: 80, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, fontWeight: '700' },
  dangerBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
});
