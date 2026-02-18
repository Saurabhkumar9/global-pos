import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, Text, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import Button from '../../components/Button';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import { generatePDF } from '../../utils/pdfGenerator';

export default function PreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [refreshing, setRefreshing] = useState(false);
  const [shopProfile, setShopProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [gstRate, setGstRate] = useState(18);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Load shop profile
      const profile = await storage.getData(STORAGE_KEYS.SHOP_PROFILE);
      setShopProfile(profile);

      // Load products
      const savedProducts = await storage.getData(STORAGE_KEYS.PRODUCTS) || [];
      setProducts(savedProducts);

      // Load GST rate
      const savedGst = await storage.getData(STORAGE_KEYS.GST_RATE);
      if (savedGst) setGstRate(savedGst);

      // Generate invoice number
      await generateInvoiceNumber();
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load bill data');
    } finally {
      setLoading(false);
    }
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

    setPdfLoading(true);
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
        date: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        }),
        time: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }),
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(pdf.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share Invoice',
          UTI: 'com.adobe.pdf'
        });
      } else {
        Alert.alert('Success', 'PDF generated successfully');
      }
    } catch (error) {
      console.error('PDF Generation Error:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleNewBill = () => {
    Alert.alert(
      'Start New Bill',
      'This will clear all current products. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            await storage.saveData(STORAGE_KEYS.PRODUCTS, []);
            router.push('/products');
          }
        }
      ]
    );
  };

  const { subtotal, gstAmount, total } = calculateTotals();

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="text-gray-600 mt-4">Loading bill preview...</Text>
      </View>
    );
  }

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
        showsVerticalScrollIndicator={false}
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
              <Text className="text-gray-500 text-sm mt-1">{shopProfile.phone}</Text>
              {shopProfile.email && (
                <Text className="text-gray-500 text-sm">{shopProfile.email}</Text>
              )}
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

          {/* Shop Address */}
          <View className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-200">
            <View className="flex-row items-center mb-2">
              <Ionicons name="location-outline" size={16} color="#64748b" />
              <Text className="text-gray-600 text-sm ml-2">Business Address</Text>
            </View>
            <Text className="text-gray-800 text-sm">{shopProfile.address}</Text>
          </View>

          {/* Products Table */}
          <View className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center">
                <Ionicons name="list" size={16} color="#2563eb" />
              </View>
              <Text className="text-lg font-semibold text-gray-800 ml-3">Items</Text>
            </View>
            
            {/* Table Header */}
            <View className="flex-row bg-gray-50 p-3 rounded-lg mb-2">
              <Text className="flex-[3] text-xs font-semibold text-gray-600">Item</Text>
              <Text className="flex-1 text-xs font-semibold text-gray-600 text-right">Price</Text>
              <Text className="flex-1 text-xs font-semibold text-gray-600 text-right">Qty</Text>
              <Text className="flex-1 text-xs font-semibold text-gray-600 text-right">Total</Text>
            </View>

            {/* Table Rows */}
            {products.map((product, index) => (
              <View 
                key={product.id} 
                className={`flex-row py-3 ${index < products.length - 1 ? 'border-b border-gray-100' : ''}`}
              >
                <View className="flex-[3]">
                  <Text className="text-sm font-medium text-gray-800">{product.name}</Text>
                  <Text className="text-xs text-gray-500 mt-0.5">{product.unitType}</Text>
                </View>
                <Text className="flex-1 text-sm text-gray-600 text-right">₹{product.unitPrice.toFixed(2)}</Text>
                <Text className="flex-1 text-sm text-gray-600 text-right">{product.quantity}</Text>
                <Text className="flex-1 text-sm font-semibold text-gray-800 text-right">
                  ₹{(product.unitPrice * product.quantity).toFixed(2)}
                </Text>
              </View>
            ))}

            {/* Subtotal Row */}
            <View className="flex-row justify-end mt-4 pt-4 border-t border-gray-200">
              <View className="w-1/2">
                <View className="flex-row justify-between py-1">
                  <Text className="text-gray-600">Subtotal:</Text>
                  <Text className="text-gray-800 font-medium">₹{subtotal.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between py-1">
                  <Text className="text-gray-600">GST ({gstRate}%):</Text>
                  <Text className="text-gray-800 font-medium">₹{gstAmount.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between py-1 font-bold">
                  <Text className="text-gray-800">Total:</Text>
                  <Text className="text-blue-600 font-bold">₹{total.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Summary Card */}
          <View className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center">
                <Ionicons name="calculator" size={16} color="#16a34a" />
              </View>
              <Text className="text-lg font-semibold text-gray-800 ml-3">Summary</Text>
            </View>

            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Total Items:</Text>
                <Text className="text-gray-800 font-medium">{products.length}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Total Quantity:</Text>
                <Text className="text-gray-800 font-medium">
                  {products.reduce((sum, p) => sum + p.quantity, 0)}
                </Text>
              </View>
              <View className="h-px bg-gray-200 my-2" />
              <View className="flex-row justify-between">
                <Text className="text-lg font-bold text-gray-800">Grand Total:</Text>
                <View className="items-end">
                  <Text className="text-2xl font-bold text-blue-600">₹{total.toFixed(2)}</Text>
                  <Text className="text-xs text-gray-500">Including GST</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Payment Status */}
          <View className="bg-green-50 rounded-xl p-5 mb-6 border border-green-200">
            <View className="flex-row items-center mb-3">
              <Ionicons name="checkmark-circle" size={22} color="#16a34a" />
              <Text className="text-green-800 font-semibold ml-2">Payment Status</Text>
            </View>
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-green-700">Amount Payable:</Text>
                <Text className="text-xs text-green-600 mt-1">Due on receipt</Text>
              </View>
              <Text className="text-2xl font-bold text-green-700">₹{total.toFixed(2)}</Text>
            </View>
            <View className="bg-green-200 rounded-full h-2 mt-4">
              <View className="bg-green-600 rounded-full h-2 w-full" />
            </View>
            <Text className="text-green-600 text-xs text-center mt-2">Payment due immediately</Text>
          </View>

          {/* Terms and Conditions */}
          <View className="bg-gray-50 rounded-xl p-4 mb-4">
            <Text className="text-xs text-gray-500 text-center">
              This is a computer generated invoice. No signature required.
            </Text>
            <Text className="text-xs text-gray-500 text-center mt-1">
              Thank you for your business!
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View className="bg-white border-t border-gray-200 p-4 shadow-lg">
        <View className="flex-row space-x-3">
          <Button
            title={pdfLoading ? "Generating..." : "Download PDF"}
            onPress={handleGeneratePDF}
            loading={pdfLoading}
            disabled={pdfLoading}
            icon={<Ionicons name="document-text-outline" size={20} color="#ffffff" />}
            className="flex-1"
          />
          <Button
            title="New Bill"
            variant="outline"
            onPress={handleNewBill}
            icon={<Ionicons name="add-circle-outline" size={20} color="#2563eb" />}
            className="px-6"
          />
        </View>
        <View className="flex-row space-x-3 mt-2">
          <Button
            title="Edit Products"
            variant="ghost"
            onPress={() => router.push('/products')}
            icon={<Ionicons name="create-outline" size={20} color="#64748b" />}
            className="flex-1"
          />
          <Button
            title="Shop Details"
            variant="ghost"
            onPress={() => router.push('/shop')}
            icon={<Ionicons name="storefront-outline" size={20} color="#64748b" />}
            className="flex-1"
          />
        </View>
      </View>
    </View>
  );
}