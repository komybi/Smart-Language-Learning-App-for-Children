import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { useChild } from '@/contexts/ChildContext';
import { getPreferences } from '@/services/preferences';

export default function Splash() {
  const { parent, loading: authLoading } = useAuth();
  const { activeChild, loading: childLoading } = useChild();
  const scale = React.useRef(new Animated.Value(0.8)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;
  const [showWelcome, setShowWelcome] = useState<boolean | null>(null);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    getPreferences()
      .then((p) => setShowWelcome(p.showWelcomeOnLaunch))
      .catch(() => setShowWelcome(true));
  }, []);

  useEffect(() => {
    if (authLoading || childLoading || showWelcome === null) return;
    const t = setTimeout(() => {
      // Landing page first by default. Parents can turn this off in Settings
      // to jump straight back into the app when they are already signed in.
      if (showWelcome || !parent) {
        router.replace('/(auth)/welcome');
      } else if (!activeChild) {
        router.replace('/(auth)/profiles');
      } else {
        router.replace('/(tabs)');
      }
    }, 1400);
    return () => clearTimeout(t);
  }, [authLoading, childLoading, parent, activeChild, showWelcome]);

  return (
    <LinearGradient colors={['#6C63FF', '#FF8A5B']} style={styles.container}>
      <Animated.View style={{ alignItems: 'center', transform: [{ scale }], opacity }}>
        <View style={styles.bubble}>
          <Text style={styles.mascot}>🦊</Text>
        </View>
        <Text style={styles.title}>LittleTalk AI</Text>
        <Text style={styles.tagline}>Learn languages with your friendly tutor!</Text>
        <View style={styles.langRow}>
          <Text style={styles.lang}>🇬🇧 English</Text>
          <Text style={styles.lang}>🇪🇹 አማርኛ</Text>
          <Text style={styles.lang}>🌿 Afaan Oromo</Text>
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bubble: { width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  mascot: { fontSize: 80 },
  title: { fontSize: 42, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  tagline: { fontSize: 18, color: 'rgba(255,255,255,0.92)', marginTop: 10, textAlign: 'center', paddingHorizontal: 30, fontWeight: '600' },
  langRow: { flexDirection: 'row', marginTop: 28, gap: 10, flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 20 },
  lang: { color: '#FFFFFF', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, fontWeight: '700', overflow: 'hidden' },
});
