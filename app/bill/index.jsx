import { View, ScrollView, Text, Alert, RefreshControl } from 'react-native';
import React, { useState, useEffect ,useCallback} from 'react';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import Button from '../../components/Button';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { generatePDF } from '../../utils/pdfGenerator';

export default function BillScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [shopProfile, setShopProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [gstRate, setGstRate] = useState(18);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    const profile = await storage.getData(STORAGE_KEYS.SHOP_PROFILE);
    setShopProfile(profile);

    const savedProducts = await storage.getData(STORAGE_KEYS.PRODUCTS) || [];
    setProducts(savedProducts);

    const savedGst = await storage.getData(STORAGE_KEYS.GST_RATE);
    if (savedGst) setGstRate(savedGst);

    generateInvoiceNumber();
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const generateInvoiceNumber = async () => {
    const lastNumber = await storage.getData(STORAGE_KEYS.INVOICE_NUMBER) || 0;
    const newNumber = lastNumber + 1;
    setInvoiceNumber(`INV-${newNumber.toString().padStart(6, '0')}`);
    await storage.saveData(STORAGE_KEYS.INVOICE_NUMBER, newNumber);
  };

  const calculateTotals = () => {
    const subtotal = products.reduce((sum, p) => sum + (p.unitPrice * p.quantity), 0);
    const gstAmount = (subtotal * gstRate) / 100;
    const total = subtotal + gstAmount;
    return { subtotal, gstAmount, total };
  };

  const handleGeneratePDF = async () => {
    if (!shopProfile) {
      Alert.alert('Error', 'Please complete shop profile first', [
        { text: 'Go to Shop', onPress: () => router.push('/shop') }
      ]);
      return;
    }

    if (products.length === 0) {
      Alert.alert('Error', 'Please add products to the bill', [
        { text: 'Add Products', onPress: () => router.push('/products') }
      ]);
      return;
    }

    setLoading(true);
    try {
      const { subtotal, gstAmount, total } = calculateTotals();
      const pdf = await generatePDF({
        shopProfile,
        products,
        gstRate,
        subtotal,
        gstAmount,
        total,
        invoiceNumber,
        date: new Date().toLocaleDateString('en-IN'),
        time: new Date().toLocaleTimeString('en-IN'),
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(pdf.uri);
      } else {
        Alert.alert('Success', 'PDF generated successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const { subtotal, gstAmount, total } = calculateTotals();

  if (!shopProfile) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center p-6">
        <View className="bg-white rounded-2xl p-8 items-center w-full shadow-sm border border-gray-200">
          <View className="w-20 h-20 bg-amber-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="alert-circle" size={40} color="#d97706" />
          </View>
          <Text className="text-xl font-bold text-gray-800 text-center">Shop Profile Missing</Text>
          <Text className="text-gray-500 text-center mt-2 mb-6">
            Please complete your shop profile before generating bills
          </Text>
          <Button
            title="Go to Shop Profile"
            onPress={() => router.push('/shop')}
            icon={<Ionicons name="arrow-forward" size={20} color="#ffffff" />}
          />
        </View>
      </View>
    );
  }

  if (products.length === 0) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center p-6">
        <View className="bg-white rounded-2xl p-8 items-center w-full shadow-sm border border-gray-200">
          <View className="w-20 h-20 bg-blue-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="cart" size={40} color="#2563eb" />
          </View>
          <Text className="text-xl font-bold text-gray-800 text-center">No Products Added</Text>
          <Text className="text-gray-500 text-center mt-2 mb-6">
            Add products to create your first invoice
          </Text>
          <Button
            title="Add Products"
            onPress={() => router.push('/products')}
            icon={<Ionicons name="add" size={20} color="#ffffff" />}
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView 
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="p-4">
          {/* Invoice Header */}
          <View className="bg-white rounded-xl p-6 mb-4 border border-gray-200 shadow-sm">
            <View className="items-center border-b border-gray-200 pb-4 mb-4">
              <Text className="text-2xl font-bold text-gray-800">{shopProfile.shopName}</Text>
              <Text className="text-gray-600 mt-1">{shopProfile.ownerName}</Text>
              {shopProfile.gstin && (
                <View className="bg-gray-100 px-3 py-1 rounded-full mt-2">
                  <Text className="text-gray-600 text-xs">GST: {shopProfile.gstin}</Text>
                </View>
              )}
            </View>

            <View className="flex-row justify-between">
              <View>
                <Text className="text-xs text-gray-500">Invoice Number</Text>
                <Text className="text-base font-bold text-blue-600">{invoiceNumber}</Text>
              </View>
              <View>
                <Text className="text-xs text-gray-500">Date</Text>
                <Text className="text-base font-medium text-gray-800">
                  {new Date().toLocaleDateString('en-IN')}
                </Text>
              </View>
              <View>
                <Text className="text-xs text-gray-500">Time</Text>
                <Text className="text-base font-medium text-gray-800">
                  {new Date().toLocaleTimeString('en-IN')}
                </Text>
              </View>
            </View>

            <View className="mt-4 pt-4 border-t border-gray-200">
              <Text className="text-xs text-gray-500">Bill To:</Text>
              <Text className="text-gray-800 font-medium mt-1">Customer</Text>
              <Text className="text-gray-600 text-sm">Walk-in Customer</Text>
            </View>
          </View>

          {/* Products Table */}
          <View className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm">
            <Text className="text-lg font-semibold text-gray-800 mb-4">Items</Text>
            
            {/* Table Header */}
            <View className="flex-row bg-gray-50 p-3 rounded-lg mb-2">
              <Text className="flex-[3] text-xs font-semibold text-gray-600">Item</Text>
              <Text className="flex-1 text-xs font-semibold text-gray-600 text-right">Price</Text>
              <Text className="flex-1 text-xs font-semibold text-gray-600 text-right">Qty</Text>
              <Text className="flex-1 text-xs font-semibold text-gray-600 text-right">Total</Text>
            </View>

            {/* Table Rows */}
            {products.map((product) => (
              <View key={product.id} className="flex-row py-3 border-b border-gray-100">
                <View className="flex-[3]">
                  <Text className="text-sm font-medium text-gray-800">{product.name}</Text>
                  <Text className="text-xs text-gray-500 mt-0.5">{product.unitType}</Text>
                </View>
                <Text className="flex-1 text-sm text-gray-600 text-right">₹{product.unitPrice}</Text>
                <Text className="flex-1 text-sm text-gray-600 text-right">{product.quantity}</Text>
                <Text className="flex-1 text-sm font-semibold text-gray-800 text-right">
                  ₹{(product.unitPrice * product.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>

          {/* Summary */}
          <View className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm">
            <View className="flex-row justify-between mb-3">
              <Text className="text-gray-600">Subtotal:</Text>
              <Text className="text-gray-800 font-medium">₹{subtotal.toFixed(2)}</Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <Text className="text-gray-600">GST ({gstRate}%):</Text>
              <Text className="text-gray-800 font-medium">₹{gstAmount.toFixed(2)}</Text>
            </View>
            <View className="h-px bg-gray-200 my-3" />
            <View className="flex-row justify-between">
              <Text className="text-xl font-bold text-gray-800">Grand Total:</Text>
              <Text className="text-xl font-bold text-blue-600">₹{total.toFixed(2)}</Text>
            </View>
          </View>

          {/* Payment Details */}
          <View className="bg-green-50 rounded-xl p-5 mb-6 border border-green-200">
            <View className="flex-row items-center mb-3">
              <Ionicons name="checkmark-circle" size={22} color="#16a34a" />
              <Text className="text-green-800 font-semibold ml-2">Payment Status</Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-green-700">Amount Payable:</Text>
              <Text className="text-xl font-bold text-green-700">₹{total.toFixed(2)}</Text>
            </View>
            <View className="bg-green-200 rounded-full h-2 mt-4">
              <View className="bg-green-600 rounded-full h-2 w-full" />
            </View>
            <Text className="text-green-600 text-xs text-center mt-2">Due Now</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View className="bg-white border-t border-gray-200 p-4 shadow-lg">
        <View className="flex-row space-x-3">
          <Button
            title="Generate PDF"
            onPress={handleGeneratePDF}
            loading={loading}
            icon={<Ionicons name="document-text-outline" size={20} color="#ffffff" />}
            className="flex-1"
          />
          <Button
            title="Edit"
            variant="outline"
            onPress={() => router.push('/products')}
            icon={<Ionicons name="create-outline" size={20} color="#2563eb" />}
            className="px-6"
          />
        </View>
      </View>
    </View>
  );
}