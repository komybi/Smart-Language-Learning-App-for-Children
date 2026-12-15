import React from 'react';
import { Tabs } from 'expo-router';
import { Text, View, Platform } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

function TabIcon({ emoji, focused, color }: { emoji: string; focused: boolean; color: string }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', top: Platform.OS === 'ios' ? 0 : 2 }}>
      <Text style={{ fontSize: focused ? 26 : 22, opacity: focused ? 1 : 0.7 }}>{emoji}</Text>
    </View>
  );
}

export default function TabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ focused, color }) => <TabIcon emoji="🏠" focused={focused} color={color} /> }} />
      <Tabs.Screen name="talk" options={{ title: 'Talk', tabBarIcon: ({ focused, color }) => <TabIcon emoji="🎤" focused={focused} color={color} /> }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarIcon: ({ focused, color }) => <TabIcon emoji="📚" focused={focused} color={color} /> }} />
      <Tabs.Screen name="games" options={{ title: 'Games', tabBarIcon: ({ focused, color }) => <TabIcon emoji="🎮" focused={focused} color={color} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: ({ focused, color }) => <TabIcon emoji="⭐" focused={focused} color={color} /> }} />
      <Tabs.Screen name="parent" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
