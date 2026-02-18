import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { storage, STORAGE_KEYS } from '../utils/storage';

export default function HomeScreen() {
  const [stats, setStats] = useState({
    products: 0,
    shopSetup: false,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const products = await storage.getData(STORAGE_KEYS.PRODUCTS) || [];
    const shop = await storage.getData(STORAGE_KEYS.SHOP_PROFILE);
    setStats({
      products: products.length,
      shopSetup: !!shop,
    });
  };

  const menuItems = [
    {
      title: 'Shop Profile',
      icon: 'storefront',
      color: '#2563eb',
      href: '/shop',
      description: 'Setup your business details',
    },
    {
      title: 'Add Products',
      icon: 'cart',
      color: '#16a34a',
      href: '/products',
      description: 'Add items to your bill',
    },
    {
      title: 'Generate Bill',
      icon: 'receipt',
      color: '#dc2626',
      href: '/bill',
      description: 'Preview and create invoice',
    },
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-8 border-b border-gray-200">
        <Text className="text-3xl font-bold text-gray-800">POS Billing</Text>
        <Text className="text-gray-500 mt-2">Professional invoicing for your business</Text>
      </View>

      {/* Stats Cards */}
      <View className="flex-row px-4 mt-6">
        <View className="flex-1 bg-white rounded-xl p-4 mr-2 shadow-sm border border-gray-100">
          <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mb-3">
            <Ionicons name="cube-outline" size={20} color="#2563eb" />
          </View>
          <Text className="text-2xl font-bold text-gray-800">{stats.products}</Text>
          <Text className="text-gray-500 text-sm">Total Products</Text>
        </View>
        
        <View className="flex-1 bg-white rounded-xl p-4 ml-2 shadow-sm border border-gray-100">
          <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center mb-3">
            <Ionicons 
              name={stats.shopSetup ? "checkmark-circle" : "alert-circle"} 
              size={20} 
              color={stats.shopSetup ? "#16a34a" : "#ca8a04"} 
            />
          </View>
          <Text className="text-2xl font-bold text-gray-800">
            {stats.shopSetup ? 'Ready' : 'Setup'}
          </Text>
          <Text className="text-gray-500 text-sm">Shop Status</Text>
        </View>
      </View>

      {/* Menu Grid */}
      <View className="px-4 mt-6">
        <Text className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</Text>
        {menuItems.map((item, index) => (
          <Link href={item.href} key={index} asChild>
            <TouchableOpacity className="bg-white rounded-xl p-5 mb-3 flex-row items-center border border-gray-100 shadow-sm">
              <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: `${item.color}15` }}>
                <Ionicons name={item.icon} size={24} color={item.color} />
              </View>
              <View className="flex-1 ml-4">
                <Text className="text-lg font-semibold text-gray-800">{item.title}</Text>
                <Text className="text-gray-500 text-sm mt-1">{item.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>
          </Link>
        ))}
      </View>

      {/* Recent Activity */}
      <View className="px-4 mt-6 mb-8">
        <Text className="text-lg font-semibold text-gray-800 mb-4">Quick Tips</Text>
        <View className="bg-blue-50 rounded-xl p-5 border border-blue-200">
          <View className="flex-row items-center mb-3">
            <Ionicons name="information-circle" size={24} color="#2563eb" />
            <Text className="text-blue-800 font-semibold ml-2">Getting Started</Text>
          </View>
          <Text className="text-blue-700 text-sm leading-5">
            1. Complete your shop profile{'\n'}
            2. Add products with prices{'\n'}
            3. Generate and share PDF bills
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}