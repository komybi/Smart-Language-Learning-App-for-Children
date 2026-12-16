import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useChild } from '@/contexts/ChildContext';
import { getPreferences, setPreference, type Preferences } from '@/services/preferences';

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const { signOut } = useAuth();
  const { activeChild } = useChild();
  const [prefs, setPrefs] = useState<Preferences>({
    autoTalk: true,
    speakReplies: true,
    showWelcomeOnLaunch: true,
  });
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    getPreferences().then(setPrefs).catch(() => {});
  }, []);

  function updatePref<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPrefs((prev) => ({ ...prev, [key]: value }));
    setPreference(key, value).catch(() => {});
  }

  const doSignOut = async () => {
    setConfirmSignOut(false);
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Make LittleTalk comfortable for your child.</Text>

        <SectionTitle title="Appearance" />
        <Card>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {(['system', 'light', 'dark'] as const).map((m) => {
              const sel = mode === m;
              return (
                <TouchableOpacity key={m} onPress={() => setMode(m)} style={[styles.modeBtn, { backgroundColor: sel ? colors.primary : colors.surfaceAlt, borderColor: sel ? colors.primary : colors.border }]}>
                  <Text style={{ color: sel ? '#fff' : colors.text, fontWeight: '800', textTransform: 'capitalize' }}>{m}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <SectionTitle title="Voice assistant" />
        <Card>
          <ToggleRow
            label="Auto-talk"
            description="The tutor listens again after it finishes speaking."
            value={prefs.autoTalk}
            onValueChange={(v) => updatePref('autoTalk', v)}
            colors={colors}
            last
          />
          <ToggleRow
            label="Speak replies aloud"
            description="Turn off if you only want to read the tutor's answers."
            value={prefs.speakReplies}
            onValueChange={(v) => updatePref('speakReplies', v)}
            colors={colors}
            last
          />
        </Card>

        <SectionTitle title="App launch" />
        <Card>
          <ToggleRow
            label="Show landing page first"
            description="Start on the welcome page, even if you are already signed in."
            value={prefs.showWelcomeOnLaunch}
            onValueChange={(v) => updatePref('showWelcomeOnLaunch', v)}
            colors={colors}
            last
          />
        </Card>

        <SectionTitle title="Child profile" />
        <Card>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{activeChild?.avatar} {activeChild?.nickname || 'No active child'}</Text>
          <Text style={{ color: colors.textMuted, marginTop: 4 }}>
            {activeChild ? `Age ${activeChild.age_group} • Learning ${activeChild.preferred_language.toUpperCase()}` : 'Select a profile to personalize learning.'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/profiles')} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.primary, fontWeight: '800' }}>Switch profile →</Text>
          </TouchableOpacity>
        </Card>

        <SectionTitle title="Safety & privacy" />
        <Card>
          <Text style={{ color: colors.text, lineHeight: 22 }}>
            • Parent consent is required before AI features.{"\n"}
            • No public chat, no ads, no external links for children.{"\n"}
            • Only a nickname and age group are collected for the child profile.{"\n"}
            • Parents can review progress and delete a child profile from the Parent Dashboard.{"\n"}
            • Voice is used for practice and transcription; keep recordings minimal and secure.
          </Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/parent')} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.primary, fontWeight: '800' }}>Open Parent Dashboard →</Text>
          </TouchableOpacity>
        </Card>

        <SectionTitle title="About" />
        <Card>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>LittleTalk AI</Text>
          <Text style={{ color: colors.textMuted, marginTop: 4, lineHeight: 20 }}>Version 1.0.0 • A friendly language tutor for children.</Text>
          <Text style={{ color: colors.textMuted, marginTop: 8, lineHeight: 20 }}>Languages: English, አማርኛ, Afaan Oromo.</Text>
        </Card>

        <TouchableOpacity
          style={{ marginTop: 24, alignItems: 'center' }}
          onPress={() => setConfirmSignOut(true)}
        >
          <Text style={{ color: colors.danger, fontWeight: '800', fontSize: 15 }}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={confirmSignOut} transparent animationType="fade" onRequestClose={() => setConfirmSignOut(false)}>
        <View style={styles.modalOverlay}>
          <Card style={styles.modalCard}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Sign out?</Text>
            <Text style={{ color: colors.textMuted, lineHeight: 22, marginTop: 8 }}>
              You will need to sign in again before your child can keep learning.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setConfirmSignOut(false)} style={[styles.modalBtn, { borderColor: colors.border }]}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={doSignOut} style={[styles.modalBtn, { borderColor: colors.danger }]}>
                <Text style={{ color: colors.danger, fontWeight: '800' }}>Sign out</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

function ToggleRow({ label, description, value, onValueChange, colors, last }: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  colors: any;
  last?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={() => onValueChange(!value)}
      style={[styles.toggleRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 14, marginBottom: 14 }]}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{label}</Text>
        {description ? <Text style={{ color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: 3 }}>{description}</Text> : null}
      </View>
      <View style={[styles.switch, { backgroundColor: value ? colors.primary : colors.border }]}>
        <View style={[styles.knob, { transform: [{ translateX: value ? 18 : 0 }] }]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', marginTop: 4 },
  sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  modeBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
  toggleRow: { flexDirection: 'row', alignItems: 'center' },
  switch: { width: 44, height: 26, borderRadius: 13, padding: 3, justifyContent: 'center' },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', maxWidth: 360 },
  modalTitle: { fontSize: 20, fontWeight: '900' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  modalBtn: { borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16 },
});
