import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

export default function Button({ 
  title, 
  onPress, 
  variant = 'primary', 
  size = 'default',
  loading = false,
  disabled = false,
  icon,
  className = '',
}) {
  const getVariantClasses = () => {
    const variants = {
      primary: 'bg-blue-600 active:bg-blue-700',
      secondary: 'bg-gray-600 active:bg-gray-700',
      success: 'bg-green-600 active:bg-green-700',
      danger: 'bg-red-600 active:bg-red-700',
      warning: 'bg-amber-600 active:bg-amber-700',
      outline: 'bg-transparent border-2 border-blue-600 active:bg-blue-50',
      ghost: 'bg-transparent active:bg-gray-100',
    };
    return variants[variant] || variants.primary;
  };

  const getTextClasses = () => {
    const textVariants = {
      primary: 'text-white',
      secondary: 'text-white',
      success: 'text-white',
      danger: 'text-white',
      warning: 'text-white',
      outline: 'text-blue-600',
      ghost: 'text-gray-700',
    };
    return textVariants[variant] || textVariants.primary;
  };

  const getSizeClasses = () => {
    const sizes = {
      small: 'px-3 py-2',
      default: 'px-4 py-3',
      large: 'px-6 py-4',
    };
    return sizes[size] || sizes.default;
  };

  return (
    <TouchableOpacity
      className={`
        rounded-lg flex-row items-center justify-center
        ${getSizeClasses()}
        ${getVariantClasses()}
        ${disabled || loading ? 'opacity-50' : ''}
        ${className}
      `}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'outline' || variant === 'ghost' ? '#2563eb' : '#ffffff'} 
          size="small"
        />
      ) : (
        <>
          {icon && <View className="mr-2">{icon}</View>}
          <Text className={`font-semibold text-base ${getTextClasses()}`}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}