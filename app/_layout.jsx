import { Tabs } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import '../global.css'

export default function Layout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#2563eb',
          tabBarInactiveTintColor: '#64748b',
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: '#e2e8f0',
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerStyle: {
            backgroundColor: '#ffffff',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            color: '#1e293b',
            fontSize: 18,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
            headerTitle: 'POS Billing',
          }}
        />
        <Tabs.Screen
          name="shop/index"
          options={{
            title: 'Shop',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="storefront-outline" size={size} color={color} />
            ),
            headerTitle: 'Shop Profile',
          }}
        />
        <Tabs.Screen
          name="products/index"
          options={{
            title: 'Products',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cart-outline" size={size} color={color} />
            ),
            headerTitle: 'Products',
          }}
        />
        <Tabs.Screen
          name="bill/index"
          options={{
            title: 'Bill',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="receipt-outline" size={size} color={color} />
            ),
            headerTitle: 'Bill Preview',
          }}
        />
        <Tabs.Screen
          name="preview/index"
          options={{
            href: null, // Hide from tabs
            headerTitle: 'Invoice Preview',
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}