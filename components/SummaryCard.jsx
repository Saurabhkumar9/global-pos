import React from 'react';
import { View, Text } from 'react-native';

export default function SummaryCard({ subtotal, gstAmount, total, gstRate }) {
  return (
    <View className="bg-white p-5 rounded-xl shadow-sm mb-4">
      <Text className="text-lg font-semibold text-gray-800 mb-4">
        Bill Summary
      </Text>

      <View className="space-y-2">
        <View className="flex-row justify-between py-2">
          <Text className="text-gray-600">Subtotal</Text>
          <Text className="text-gray-800 font-medium">₹{subtotal.toFixed(2)}</Text>
        </View>

        <View className="flex-row justify-between py-2 border-t border-gray-100">
          <Text className="text-gray-600">GST ({gstRate}%)</Text>
          <Text className="text-gray-800 font-medium">₹{gstAmount.toFixed(2)}</Text>
        </View>

        <View className="flex-row justify-between py-3 border-t-2 border-gray-200 mt-2">
          <Text className="text-lg font-bold text-gray-800">Grand Total</Text>
          <Text className="text-lg font-bold text-blue-600">₹{total.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}