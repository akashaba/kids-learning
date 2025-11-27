import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { Colors } from '../../constants/colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.cardBackground,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: Colors.background,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          fontSize: 24,
          fontWeight: 'bold',
          color: Colors.text,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="🏠" color={color} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="letters"
        options={{
          title: 'Letters',
          tabBarIcon: ({ color }) => <TabBarIcon name="🔤" color={color} />,
          headerTitle: 'Learn Letters',
        }}
      />
      <Tabs.Screen
        name="numbers"
        options={{
          title: 'Numbers',
          tabBarIcon: ({ color }) => <TabBarIcon name="🔢" color={color} />,
          headerTitle: 'Learn Numbers',
        }}
      />
      <Tabs.Screen
        name="phonics"
        options={{
          title: 'Phonics',
          tabBarIcon: ({ color }) => <TabBarIcon name="🎵" color={color} />,
          headerTitle: 'Learn Phonics',
        }}
      />
      <Tabs.Screen
        name="words"
        options={{
          title: 'Words',
          tabBarIcon: ({ color }) => <TabBarIcon name="📖" color={color} />,
          headerTitle: 'Learn Words',
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: 'Games',
          tabBarIcon: ({ color }) => <TabBarIcon name="🎮" color={color} />,
          headerTitle: 'Learning Games',
        }}
      />
      <Tabs.Screen
        name="shapes"
        options={{
          title: 'Shapes',
          tabBarIcon: ({ color }) => <TabBarIcon name="🔷" color={color} />,
          headerTitle: 'Learn Shapes',
        }}
      />
      <Tabs.Screen
        name="colors"
        options={{
          title: 'Colors',
          tabBarIcon: ({ color }) => <TabBarIcon name="🌈" color={color} />,
          headerTitle: 'Learn Colors',
        }}
      />
      <Tabs.Screen
        name="animals"
        options={{
          title: 'Animals',
          tabBarIcon: ({ color }) => <TabBarIcon name="🦁" color={color} />,
          headerTitle: 'Meet Animals',
        }}
      />
    </Tabs>
  );
}

interface TabBarIconProps {
  name: string;
  color: string;
}

function TabBarIcon({ name, color }: TabBarIconProps) {
  return (
    <Text style={{ fontSize: 28, opacity: color === Colors.primary ? 1 : 0.5 }}>
      {name}
    </Text>
  );
}
