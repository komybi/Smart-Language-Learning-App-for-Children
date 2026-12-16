import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Card } from '@/components/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

export default function ParentAuth() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'login' | 'signup'>(params.mode === 'login' ? 'login' : 'signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();
  const { signIn, signUp, signOut, isConfigured } = useAuth();

  const onSubmit = async () => {
    if (mode === 'signup') {
      if (!name.trim()) return Alert.alert('Name needed', 'Please enter your name so we can set up your parent account.');
      if (!consent) return Alert.alert('Parent consent needed', 'Please confirm you are the parent or guardian and agree to the child-safe use of LittleTalk AI.');
    }
    if (!email.trim() || !password.trim()) return Alert.alert('Missing info', 'Please enter your email and password.');
    if (password.length < 6) return Alert.alert('Password too short', 'Please use a password with at least 6 characters.');

    setLoading(true);
    const res = mode === 'signup'
      ? await signUp(email.trim(), password, name.trim())
      : await signIn(email.trim(), password);
    setLoading(false);

    if (res.error) {
      Alert.alert(mode === 'signup' ? 'Could not create account' : 'Could not sign in', res.error);
      return;
    }
    if ('needsConfirmation' in res && res.needsConfirmation) {
      Alert.alert(
        'Check your email',
        'Your account was created. Please confirm your email address, then come back and sign in.',
      );
      setMode('login');
      return;
    }

    if (mode === 'signup') {
      await signOut();
      setPassword('');
      setConsent(false);
      setMode('login');
      Alert.alert('Account created', 'Your parent account is ready. Sign in to get started.');
      router.replace('/(auth)/parent-auth?mode=login');
      return;
    }

    router.replace('/(auth)/profiles');
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={styles.emoji}>👨‍👩‍👧</Text>
          <Text style={[styles.title, { color: colors.text }]}>{mode === 'signup' ? 'Parent account' : 'Welcome back'}</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            {mode === 'signup'
              ? 'Create a parent account to manage your child’s learning safely.'
              : 'Sign in to continue your child’s learning journey.'}
          </Text>

          {!isConfigured && (
            <Card color="#FFF4D6" style={{ marginBottom: 14 }}>
              <Text style={{ color: '#7A5A00', fontWeight: '700', marginBottom: 4 }}>Demo mode</Text>
              <Text style={{ color: '#7A5A00', lineHeight: 20 }}>
                Supabase is not configured yet. You can still explore the app locally. Add your Supabase keys to enable real accounts and cloud sync.
              </Text>
            </Card>
          )}

          <Card>
            {mode === 'signup' && (
              <Field label="Your name" value={name} onChangeText={setName} placeholder="e.g. Sara" colors={colors} />
            )}
            <Field label="Email" value={email} onChangeText={setEmail} placeholder="parent@example.com" colors={colors} keyboardType="email-address" autoCapitalize="none" />
            <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" colors={colors} secureTextEntry />

            {mode === 'signup' && (
              <TouchableOpacity style={styles.consentRow} onPress={() => setConsent(!consent)} activeOpacity={0.8}>
                <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: consent ? colors.primary : 'transparent' }]}>
                  {consent ? <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text> : null}
                </View>
                <Text style={[styles.consentText, { color: colors.textMuted }]}>
                  I am a parent/guardian and I consent to my child using LittleTalk AI for educational purposes. I understand I can review and delete my child's data.
                </Text>
              </TouchableOpacity>
            )}

            <PrimaryButton
              title={mode === 'signup' ? 'Create account' : 'Sign in'}
              onPress={onSubmit}
              loading={loading}
              style={{ marginTop: 8 }}
            />
          </Card>

          <TouchableOpacity onPress={() => setMode(mode === 'signup' ? 'login' : 'signup')} style={{ marginTop: 20, alignItems: 'center' }}>
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 15 }}>
              {mode === 'signup' ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({ label, colors, ...props }: any) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 6, fontSize: 14 }}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={colors.textMuted}
        style={{ backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 16, color: colors.text }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: 24 },
  emoji: { fontSize: 56, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 30, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  sub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 20, paddingHorizontal: 10 },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 10 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 2 },
  consentText: { flex: 1, fontSize: 13, lineHeight: 19 },
});
