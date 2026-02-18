import { View, ScrollView, Text, Alert, TextInput } from 'react-native';

import React, { useState, useEffect } from 'react';

import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../../components/ProductCard';
import Button from '../../components/Button';
import ProductModal from '../../components/ProductModal';
import SummaryCard from '../../components/SummaryCard';
import { storage, STORAGE_KEYS } from '../../utils/storage';
// import  TextInput  from '../../components/InputField';

export default function ProductsScreen() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [gstRate, setGstRate] = useState(18);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const savedProducts = await storage.getData(STORAGE_KEYS.PRODUCTS) || [];
    setProducts(savedProducts);

    const savedGst = await storage.getData(STORAGE_KEYS.GST_RATE);
    if (savedGst) setGstRate(savedGst);
  };

  const saveProducts = async (updatedProducts) => {
    setProducts(updatedProducts);
    await storage.saveData(STORAGE_KEYS.PRODUCTS, updatedProducts);
  };

  const handleAddProduct = (product) => {
    const updatedProducts = [...products, { ...product, id: Date.now().toString() }];
    saveProducts(updatedProducts);
  };

  const handleUpdateProduct = (id, updates) => {
    const updatedProducts = products.map(p =>
      p.id === id ? { ...p, ...updates } : p
    );
    saveProducts(updatedProducts);
  };

  const handleDeleteProduct = (id) => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedProducts = products.filter(p => p.id !== id);
            saveProducts(updatedProducts);
          },
        },
      ]
    );
  };

  const handleGstChange = async (rate) => {
    setGstRate(rate);
    await storage.saveData(STORAGE_KEYS.GST_RATE, rate);
  };

  const calculateTotals = () => {
    const subtotal = products.reduce((sum, p) => sum + (p.unitPrice * p.quantity), 0);
    const gstAmount = (subtotal * gstRate) / 100;
    const total = subtotal + gstAmount;
    return { subtotal, gstAmount, total };
  };

  const { subtotal, gstAmount, total } = calculateTotals();

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* GST Input Card */}
          <View className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center">
                <Ionicons name="calculator" size={16} color="#16a34a" />
              </View>
              <Text className="text-base font-semibold text-gray-800 ml-3">GST Settings</Text>
            </View>

            <View className="flex-row items-center">
              <View className="flex-1">
                <Text className="text-sm text-gray-600 mb-2">GST Rate (%)</Text>
                <View className="flex-row items-center">
                  <View className="flex-1 border border-gray-300 rounded-lg px-4 py-3 bg-white">
                    <TextInput
                      value={gstRate.toString()}
                      onChangeText={(text) => handleGstChange(parseFloat(text) || 0)}
                      keyboardType="numeric"
                      placeholder="Enter GST rate"
                      className="text-base"
                    />
                  </View>
                  <Text className="ml-3 text-gray-600 text-lg">%</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Products List */}
          {products.length === 0 ? (
            <View className="bg-white rounded-xl p-12 items-center border border-gray-200 mb-4">
              <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
                <Ionicons name="cart-outline" size={40} color="#94a3b8" />
              </View>
              <Text className="text-gray-500 text-center text-lg">No Products Yet</Text>
              <Text className="text-gray-400 text-center mt-2">
                Tap the + button to add your first product
              </Text>
            </View>
          ) : (
            <>
              {products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onUpdate={handleUpdateProduct}
                  onDelete={handleDeleteProduct}
                />
              ))}
            </>
          )}

          {/* Summary */}
          {products.length > 0 && (
            <SummaryCard
              subtotal={subtotal}
              gstRate={gstRate}
              gstAmount={gstAmount}
              total={total}
            />
          )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View className="absolute bottom-4 right-4 left-4 flex-row">
        {products.length > 0 && (
          <View className="flex-1 mr-2">
            <Button
              title="Preview Bill"
              onPress={() => router.push('/preview')}
              variant="primary"
              icon={<Ionicons name="eye-outline" size={20} color="#ffffff" />}
            />
          </View>
        )}

        <View className="flex-1">
          <Button
            title="Add Product"
            onPress={() => setModalVisible(true)}
            variant={products.length > 0 ? "success" : "primary"}
            icon={<Ionicons name="add" size={20} color="#ffffff" />}
          />
        </View>
      </View>


      {/* Add Product Modal */}
      <ProductModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddProduct}
      />
    </View>
  );
}