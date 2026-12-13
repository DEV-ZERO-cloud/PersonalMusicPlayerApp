import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useUI } from '../../hooks/useStores';
import { MiniPlayer } from '../../components/player/MiniPlayer';

export default function TabLayout() {
  const { miniPlayerVisible } = useUI();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#346cfa',
        tabBarInactiveTintColor: '#8e8e93',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
        tabBarStyle: {
          backgroundColor: '#0d0d11',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: '#24242a',
          height: 62,
          paddingTop: 7,
          paddingHorizontal: 5,
        },
        tabBarItemStyle: { minWidth: 60 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Buscar',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'search' : 'search-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Biblioteca',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'library' : 'library-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="playing"
        options={{
          title: 'Reproduciendo',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'musical-notes' : 'musical-notes-outline'} size={22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}