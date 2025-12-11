import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandColors } from '@/constants/theme';

type ButtonVariant = 'gradient' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'white';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
}

export function Button({
  title,
  onPress,
  variant = 'gradient',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  className = '',
}: ButtonProps) {
  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-5 py-2.5';
      case 'md':
        return 'px-6 py-3.5';
      case 'lg':
        return 'px-8 py-4';
      default:
        return 'px-6 py-3.5';
    }
  };

  const getTextSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'text-sm';
      case 'md':
        return 'text-base';
      case 'lg':
        return 'text-lg';
      default:
        return 'text-base';
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'gradient':
      case 'primary':
      case 'secondary':
        return 'text-white';
      case 'white':
        return 'text-primary';
      case 'outline':
      case 'ghost':
        return 'text-primary';
      default:
        return 'text-white';
    }
  };

  const content = (
    <View className="flex-row items-center justify-center gap-2">
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'ghost' ? BrandColors.primary : '#FFFFFF'} />
      ) : (
        <>
          {icon && icon}
          <Text className={`${getTextColor()} ${getTextSizeStyles()} font-semibold`}>
            {title}
          </Text>
        </>
      )}
    </View>
  );

  if (variant === 'gradient') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        className={`${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-50' : ''}`}
        activeOpacity={0.8}
        style={{ shadowColor: BrandColors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 5 }}
      >
        <LinearGradient
          colors={[BrandColors.gradientStart, BrandColors.gradientMiddle, BrandColors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className={`${getSizeStyles()} rounded-button ${className}`}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary shadow-button';
      case 'secondary':
        return 'bg-secondary';
      case 'white':
        return 'bg-white shadow-card';
      case 'outline':
        return 'bg-transparent border-2 border-primary';
      case 'ghost':
        return 'bg-transparent';
      default:
        return 'bg-primary';
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`
        ${getVariantStyles()}
        ${getSizeStyles()}
        rounded-button
        flex-row items-center justify-center
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50' : ''}
        ${className}
      `}
      activeOpacity={0.8}
    >
      {content}
    </TouchableOpacity>
  );
}
