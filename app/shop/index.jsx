import { View, ScrollView, Alert, KeyboardAvoidingView, Platform ,Text} from 'react-native';
import React, { useState, useEffect } from 'react';



import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import InputField from '../../components/InputField';
import Button from '../../components/Button';
import { storage, STORAGE_KEYS } from '../../utils/storage';

export default function ShopScreen() {
  const router = useRouter();
  const [shopProfile, setShopProfile] = useState({
    shopName: '',
    ownerName: '',
    phone: '',
    address: '',
    gstin: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadShopProfile();
  }, []);

  const loadShopProfile = async () => {
    const savedProfile = await storage.getData(STORAGE_KEYS.SHOP_PROFILE);
    if (savedProfile) {
      setShopProfile(savedProfile);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!shopProfile.shopName.trim()) newErrors.shopName = 'Shop name is required';
    if (!shopProfile.ownerName.trim()) newErrors.ownerName = 'Owner name is required';
    if (!shopProfile.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!shopProfile.address.trim()) newErrors.address = 'Address is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    const success = await storage.saveData(STORAGE_KEYS.SHOP_PROFILE, shopProfile);
    setLoading(false);

    if (success) {
      Alert.alert(
        'Success', 
        'Shop profile saved successfully',
        [{ text: 'OK', onPress: () => router.push('/products') }]
      );
    } else {
      Alert.alert('Error', 'Failed to save shop profile');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Header Card */}
          <View className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                <Ionicons name="business" size={20} color="#2563eb" />
              </View>
              <Text className="text-lg font-semibold text-gray-800 ml-3">Business Information</Text>
            </View>
            
            <InputField
              label="Shop Name"
              value={shopProfile.shopName}
              onChangeText={(text) => setShopProfile({ ...shopProfile, shopName: text })}
              placeholder="Enter shop name"
              required
              error={errors.shopName}
            />

            <InputField
              label="Owner Name"
              value={shopProfile.ownerName}
              onChangeText={(text) => setShopProfile({ ...shopProfile, ownerName: text })}
              placeholder="Enter owner name"
              required
              error={errors.ownerName}
            />

            <InputField
              label="Phone Number"
              value={shopProfile.phone}
              onChangeText={(text) => setShopProfile({ ...shopProfile, phone: text })}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
              required
              error={errors.phone}
            />

            <InputField
              label="Email (Optional)"
              value={shopProfile.email}
              onChangeText={(text) => setShopProfile({ ...shopProfile, email: text })}
              placeholder="Enter email address"
              keyboardType="email-address"
            />

            <InputField
              label="GSTIN (Optional)"
              value={shopProfile.gstin}
              onChangeText={(text) => setShopProfile({ ...shopProfile, gstin: text })}
              placeholder="Enter GSTIN"
            />

            <InputField
              label="Address"
              value={shopProfile.address}
              onChangeText={(text) => setShopProfile({ ...shopProfile, address: text })}
              placeholder="Enter complete address"
              multiline
              numberOfLines={3}
              required
              error={errors.address}
            />
          </View>

          {/* Action Buttons */}
          <View className="flex-row space-x-3">
            <View className="flex-1">
              <Button 
                title="Save & Continue"
                onPress={handleSave}
                loading={loading}
                icon={<Ionicons name="save-outline" size={20} color="#ffffff" />}
              />
            </View>
          </View>

          {/* Info Card */}
          <View className="bg-amber-50 rounded-xl p-5 mt-4 border border-amber-200">
            <View className="flex-row items-center mb-2">
              <Ionicons name="information-circle" size={22} color="#d97706" />
              <Text className="text-amber-800 font-semibold ml-2">Information</Text>
            </View>
            <Text className="text-amber-700 text-sm leading-5">
              Your shop details will appear on all invoices. Make sure they are accurate before generating bills.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}