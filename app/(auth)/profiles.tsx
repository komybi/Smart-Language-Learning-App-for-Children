import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { EmptyState } from '@/components/EmptyState';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useChild } from '@/contexts/ChildContext';

export default function Profiles() {
  const { colors } = useTheme();
  const { parent, signOut } = useAuth();
  const { children, setActiveChild, loading } = useChild();

  const pick = async (child: any) => {
    await setActiveChild(child);
    router.replace('/(tabs)');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.emoji}>🌈</Text>
        <Text style={[styles.title, { color: colors.text }]}>Who is learning today?</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          Choose a child profile. Parents can create and manage profiles.
        </Text>

        {loading ? (
          <Text style={{ textAlign: 'center', color: colors.textMuted, marginTop: 30 }}>Loading profiles...</Text>
        ) : children.length === 0 ? (
          <Card style={{ marginTop: 10 }}>
            <EmptyState emoji="🧒" title="No child profile yet" message="Create a profile so LittleTalk AI can personalize lessons and keep progress safe." />
          </Card>
        ) : (
          <View style={styles.grid}>
            {children.map((child) => (
              <TouchableOpacity key={child.id} style={{ width: '48%' }} onPress={() => pick(child)} activeOpacity={0.85}>
                <Card style={styles.profileCard}>
                  <Text style={styles.avatar}>{child.avatar}</Text>
                  <Text style={[styles.name, { color: colors.text }]}>{child.nickname}</Text>
                  <Text style={[styles.meta, { color: colors.textMuted }]}>{child.age_group} years</Text>
                  <View style={[styles.langBadge, { backgroundColor: colors.primarySoft }]}>
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>
                      {child.preferred_language === 'en' ? 'English' : child.preferred_language === 'am' ? 'አማርኛ' : 'Afaan Oromo'}
                    </Text>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <PrimaryButton title="+ Add a child profile" onPress={() => router.push('/(auth)/child-setup')} style={{ marginTop: 20 }} />
        <PrimaryButton
          title="Parent dashboard"
          onPress={() => router.push('/(tabs)/parent')}
          variant="outline"
          style={{ marginTop: 12 }}
        />

        <TouchableOpacity
          style={{ marginTop: 24, alignItems: 'center' }}
          onPress={() => {
            Alert.alert('Sign out', 'Sign out of the parent account?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/welcome'); } },
            ]);
          }}
        >
          <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Sign out ({parent?.display_name || 'parent'})</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: 24, paddingBottom: 40 },
  emoji: { fontSize: 56, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 30, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  sub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 10, paddingHorizontal: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 },
  profileCard: { alignItems: 'center', paddingVertical: 20, marginBottom: 14 },
  avatar: { fontSize: 52, marginBottom: 8 },
  name: { fontSize: 18, fontWeight: '900' },
  meta: { fontSize: 13, marginTop: 2 },
  langBadge: { marginTop: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
});
