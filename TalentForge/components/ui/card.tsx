import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'gradient' | 'glass';
  className?: string;
  style?: ViewStyle;
}

export function Card({ children, onPress, variant = 'default', className = '', style }: CardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'elevated':
        return 'bg-white rounded-card p-5 shadow-card';
      case 'gradient':
        return 'bg-surface rounded-card p-5 border border-primary/10';
      case 'glass':
        return 'bg-white/90 rounded-card p-5 shadow-soft border border-borderLight';
      default:
        return 'bg-white rounded-card p-5 shadow-soft';
    }
  };

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        className={`${getVariantStyles()} ${className}`}
        style={style}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View className={`${getVariantStyles()} ${className}`} style={style}>
      {children}
    </View>
  );
}
