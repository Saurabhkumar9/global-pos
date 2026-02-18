import { View, Text, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function InputField({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  keyboardType = 'default',
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  editable = true,
  required = false,
  error,
  icon,
}) {
  return (
    <View className="mb-4">
      {label && (
        <View className="flex-row items-center mb-1">
          <Text className="text-sm font-medium text-gray-700">
            {label}
          </Text>
          {required && <Text className="text-red-500 ml-1">*</Text>}
        </View>
      )}
      <View className={`
        flex-row items-center border rounded-lg bg-white
        ${editable ? 'border-gray-300' : 'border-gray-200 bg-gray-50'}
        ${error ? 'border-red-500' : ''}
        ${multiline ? 'min-h-[100px]' : 'h-12'}
      `}>
        {icon && <View className="pl-3">{icon}</View>}
        <TextInput
          className={`
            flex-1 px-4 py-3 text-base text-gray-800
            ${!editable ? 'text-gray-500' : ''}
          `}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={editable}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </View>
      {error && (
        <View className="flex-row items-center mt-1">
          <Ionicons name="alert-circle" size={14} color="#ef4444" />
          <Text className="text-red-500 text-xs ml-1">{error}</Text>
        </View>
      )}
    </View>
  );
}