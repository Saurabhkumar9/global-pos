import { View, Text, Modal, ScrollView, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import InputField from './InputField';
import Button from './Button';

const unitTypes = ['pcs', 'kg', 'box', 'pack', 'dozen', 'liter', 'meter', 'bottle', 'piece'];

export default function ProductModal({ visible, onClose, onAdd }) {
  const [product, setProduct] = useState({
    name: '',
    unitType: 'pcs',
    unitPrice: '',
    quantity: '1',
  });

  const handleAdd = () => {
    if (!product.name || !product.unitPrice || !product.quantity) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    onAdd({
      ...product,
      unitPrice: parseFloat(product.unitPrice),
      quantity: parseInt(product.quantity),
    });

    setProduct({
      name: '',
      unitType: 'pcs',
      unitPrice: '',
      quantity: '1',
    });
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl">
          {/* Header */}
          <View className="flex-row justify-between items-center p-6 border-b border-gray-200">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                <Ionicons name="add-circle" size={20} color="#2563eb" />
              </View>
              <Text className="text-xl font-bold text-gray-800 ml-3">Add Product</Text>
            </View>
            <TouchableOpacity onPress={onClose} className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center">
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Form */}
          <ScrollView className="p-6 max-h-[70%]">
            <InputField
              label="Product Name"
              value={product.name}
              onChangeText={(text) => setProduct({ ...product, name: text })}
              placeholder="Enter product name"
              required
            />

            <Text className="text-sm font-medium text-gray-700 mb-2">Unit Type</Text>
            <View className="flex-row flex-wrap mb-4">
              {unitTypes.map(type => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setProduct({ ...product, unitType: type })}
                  className={`
                    px-4 py-2 rounded-full mr-2 mb-2 border
                    ${product.unitType === type 
                      ? 'bg-blue-600 border-blue-600' 
                      : 'bg-white border-gray-300'
                    }
                  `}
                >
                  <Text className={`
                    text-sm font-medium
                    ${product.unitType === type ? 'text-white' : 'text-gray-700'}
                  `}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <InputField
              label="Unit Price (₹)"
              value={product.unitPrice.toString()}
              onChangeText={(text) => setProduct({ ...product, unitPrice: text })}
              placeholder="Enter unit price"
              keyboardType="numeric"
              required
            />

            <InputField
              label="Quantity"
              value={product.quantity.toString()}
              onChangeText={(text) => setProduct({ ...product, quantity: text })}
              placeholder="Enter quantity"
              keyboardType="numeric"
              required
            />
          </ScrollView>

          {/* Footer */}
          <View className="p-6 border-t border-gray-200">
            <Button
              title="Add to Bill"
              onPress={handleAdd}
              icon={<Ionicons name="checkmark" size={20} color="#ffffff" />}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}