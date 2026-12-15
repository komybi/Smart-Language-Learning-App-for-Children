import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '@/contexts/ThemeContext';

type TabIconName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({ name, focused, color }: { name: TabIconName; focused: boolean; color?: ColorValue }) {
  const iconColor = typeof color === 'string' ? color : '#6C63FF';
  return <Ionicons name={name} size={focused ? 25 : 23} color={iconColor} />;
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
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ focused, color }) => <TabIcon name="home" focused={focused} color={color} /> }} />
      <Tabs.Screen name="talk" options={{ title: 'Talk', tabBarIcon: ({ focused, color }) => <TabIcon name="mic" focused={focused} color={color} /> }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarIcon: ({ focused, color }) => <TabIcon name="book" focused={focused} color={color} /> }} />
      <Tabs.Screen name="games" options={{ title: 'Games', tabBarIcon: ({ focused, color }) => <TabIcon name="game-controller" focused={focused} color={color} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: ({ focused, color }) => <TabIcon name="trophy" focused={focused} color={color} /> }} />
      <Tabs.Screen name="parent" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
