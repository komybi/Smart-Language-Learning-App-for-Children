import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useChild } from '@/contexts/ChildContext';

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const { signOut } = useAuth();
  const { activeChild } = useChild();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>? Back</Text>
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

        <SectionTitle title="Child profile" />
        <Card>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{activeChild?.avatar} {activeChild?.nickname || 'No active child'}</Text>
          <Text style={{ color: colors.textMuted, marginTop: 4 }}>
            {activeChild ? `Age ${activeChild.age_group} ? Learning ${activeChild.preferred_language.toUpperCase()}` : 'Select a profile to personalize learning.'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/profiles')} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.primary, fontWeight: '800' }}>Switch profile ?</Text>
          </TouchableOpacity>
        </Card>

        <SectionTitle title="Safety & privacy" />
        <Card>
          <Text style={{ color: colors.text, lineHeight: 22 }}>
            ? Parent consent is required before AI features.{"\n"}
            ? No public chat, no ads, no external links for children.{"\n"}
            ? Only a nickname and age group are collected for the child profile.{"\n"}
            ? Parents can review progress and delete a child profile from the Parent Dashboard.{"\n"}
            ? Voice is used for practice and transcription; keep recordings minimal and secure.
          </Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/parent')} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.primary, fontWeight: '800' }}>Open Parent Dashboard ?</Text>
          </TouchableOpacity>
        </Card>

        <SectionTitle title="About" />
        <Card>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>LittleTalk AI</Text>
          <Text style={{ color: colors.textMuted, marginTop: 4, lineHeight: 20 }}>Version 1.0.0 ? A friendly language tutor for children.</Text>
          <Text style={{ color: colors.textMuted, marginTop: 8, lineHeight: 20 }}>Languages: English, ????, Afaan Oromo.</Text>
        </Card>

        <TouchableOpacity
          style={{ marginTop: 24, alignItems: 'center' }}
          onPress={() => {
            Alert.alert('Sign out', 'Sign out of the parent account?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/welcome'); } },
            ]);
          }}
        >
          <Text style={{ color: colors.danger, fontWeight: '800', fontSize: 15 }}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', marginTop: 4 },
  sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  modeBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
});
