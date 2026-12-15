import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { AVATARS, AGE_GROUPS, LANGUAGES } from '@/constants/languages';
import { SupportedLanguage, AgeGroup } from '@/types';

export default function ChildSetup() {
  const { colors } = useTheme();
  const { addChild } = useChild();
  const [nickname, setNickname] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('4-6');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const name = nickname.trim();
    if (!name) return Alert.alert('Nickname needed', 'Please give your child a nickname (no full name needed).');
    if (name.length < 2) return Alert.alert('Nickname too short', 'Please use at least 2 characters.');
    setSaving(true);
    const res = await addChild({ nickname: name, age_group: ageGroup, avatar, preferred_language: language });
    setSaving(false);
    if (res.error) {
      Alert.alert('Could not save', res.error);
      return;
    }
    router.replace('/(auth)/profiles');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.emoji}>🧒</Text>
        <Text style={[styles.title, { color: colors.text }]}>Create child profile</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          We only need a nickname, age group, and language. No full name, phone number, or location.
        </Text>

        <Card style={{ marginBottom: 16 }}>
          <Text style={[styles.label, { color: colors.text }]}>Nickname</Text>
          <TextInput
            value={nickname}
            onChangeText={setNickname}
            placeholder="e.g. Mimi"
            placeholderTextColor={colors.textMuted}
            maxLength={20}
            style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
          />

          <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Age group</Text>
          <View style={styles.rowWrap}>
            {AGE_GROUPS.map((g) => {
              const selected = ageGroup === g.value;
              return (
                <TouchableOpacity
                  key={g.value}
                  onPress={() => setAgeGroup(g.value)}
                  style={[styles.choice, { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primarySoft : colors.surfaceAlt }]}
                >
                  <Text style={{ fontSize: 20 }}>{g.emoji}</Text>
                  <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>{g.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Choose an avatar</Text>
          <View style={styles.avatarGrid}>
            {AVATARS.map((a) => {
              const selected = avatar === a;
              return (
                <TouchableOpacity
                  key={a}
                  onPress={() => setAvatar(a)}
                  style={[styles.avatar, { borderColor: selected ? colors.primary : 'transparent', backgroundColor: selected ? colors.primarySoft : colors.surfaceAlt }]}
                >
                  <Text style={{ fontSize: 30 }}>{a}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Learning language</Text>
          {LANGUAGES.map((l) => {
            const selected = language === l.code;
            return (
              <TouchableOpacity
                key={l.code}
                onPress={() => setLanguage(l.code)}
                style={[styles.langRow, { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primarySoft : colors.surfaceAlt }]}
              >
                <Text style={{ fontSize: 26, marginRight: 12 }}>{l.flag}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{l.name}</Text>
                  <Text style={{ color: colors.textMuted, marginTop: 2 }}>{l.nativeName} • "{l.greeting}"</Text>
                </View>
                {selected && <Text style={{ color: colors.primary, fontWeight: '900', fontSize: 18 }}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </Card>

        <PrimaryButton title="Save profile" onPress={onSave} loading={saving} />
        <PrimaryButton title="Cancel" onPress={() => router.back()} variant="ghost" style={{ marginTop: 10, marginBottom: 30 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: 24 },
  emoji: { fontSize: 56, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 30, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  sub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 20, paddingHorizontal: 10 },
  label: { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 16 },
  rowWrap: { flexDirection: 'row', gap: 10 },
  choice: { flex: 1, paddingVertical: 14, borderRadius: 16, borderWidth: 2, alignItems: 'center' },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  avatar: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  langRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, borderWidth: 2, marginBottom: 10 },
});
