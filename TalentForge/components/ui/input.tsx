import React from 'react';
import { View, TextInput, Text, TextInputProps } from 'react-native';
import { BrandColors } from '@/constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  helperText,
  icon,
  containerClassName = '',
  className = '',
  ...textInputProps
}: InputProps) {
  return (
    <View className={`w-full ${containerClassName}`}>
      {label && (
        <Text className="text-textPrimary font-medium text-sm mb-2">
          {label}
        </Text>
      )}
      <View className="relative">
        {icon && (
          <View className="absolute left-4 top-4 z-10">
            {icon}
          </View>
        )}
        <TextInput
          className={`
            bg-surface border-2 border-borderLight rounded-input
            px-4 py-4 text-textPrimary font-medium
            ${icon ? 'pl-12' : ''}
            ${error ? 'border-error bg-errorLight/20' : 'border-borderLight'}
            ${className}
          `}
          style={{ fontSize: 15 }}
          placeholderTextColor={BrandColors.textMuted}
          {...textInputProps}
        />
      </View>
      {error && (
        <Text className="text-error text-xs mt-1">
          {error}
        </Text>
      )}
      {helperText && !error && (
        <Text className="text-textSecondary text-xs mt-1">
          {helperText}
        </Text>
      )}
    </View>
  );
}
