import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProductCard({ product, onUpdate, onDelete }) {
  const total = product.unitPrice * product.quantity;

  return (
    <View className="bg-white rounded-xl p-4 mb-3 border border-gray-200 shadow-sm">
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <View className="flex-row items-center">
            <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center mr-2">
              <Ionicons name="cube" size={16} color="#2563eb" />
            </View>
            <View>
              <Text className="text-lg font-semibold text-gray-800">{product.name}</Text>
              <View className="flex-row items-center mt-1">
                <Text className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600">
                  {product.unitType}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <TouchableOpacity 
          onPress={() => onDelete(product.id)} 
          className="w-8 h-8 bg-red-50 rounded-full items-center justify-center"
        >
          <Ionicons name="trash-outline" size={16} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-between mt-4 pt-4 border-t border-gray-100">
        <View className="flex-1">
          <Text className="text-xs text-gray-500">Unit Price</Text>
          <Text className="text-lg font-bold text-gray-800">₹{product.unitPrice}</Text>
        </View>
        
        <View className="flex-1 items-center">
          <Text className="text-xs text-gray-500 mb-1">Quantity</Text>
          <View className="flex-row items-center bg-gray-100 rounded-lg">
            <TouchableOpacity
              onPress={() => onUpdate(product.id, { quantity: Math.max(0, product.quantity - 1) })}
              className="w-8 h-8 items-center justify-center"
            >
              <Ionicons name="remove" size={18} color="#64748b" />
            </TouchableOpacity>
            <Text className="w-8 text-center font-semibold text-gray-800">{product.quantity}</Text>
            <TouchableOpacity
              onPress={() => onUpdate(product.id, { quantity: product.quantity + 1 })}
              className="w-8 h-8 items-center justify-center"
            >
              <Ionicons name="add" size={18} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View className="flex-1 items-end">
          <Text className="text-xs text-gray-500">Item Total</Text>
          <Text className="text-lg font-bold text-blue-600">₹{total.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}