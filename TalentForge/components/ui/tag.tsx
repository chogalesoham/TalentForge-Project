import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

type TagVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'neutral';

interface TagProps {
  label: string;
  variant?: TagVariant;
  onPress?: () => void;
  onRemove?: () => void;
  className?: string;
}

export function Tag({
  label,
  variant = 'neutral',
  onPress,
  onRemove,
  className = '',
}: TagProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary/10 border-primary/20';
      case 'secondary':
        return 'bg-secondary/10 border-secondary/20';
      case 'success':
        return 'bg-success/10 border-success/20';
      case 'warning':
        return 'bg-warning/10 border-warning/20';
      case 'error':
        return 'bg-error/10 border-error/20';
      case 'neutral':
        return 'bg-surface border-border';
      default:
        return 'bg-surface border-border';
    }
  };

  const getTextVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'text-primary';
      case 'secondary':
        return 'text-secondary';
      case 'success':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-error';
      case 'neutral':
        return 'text-textPrimary';
      default:
        return 'text-textPrimary';
    }
  };

  const content = (
    <View className={`
      ${getVariantStyles()}
      border rounded-full px-3 py-1 flex-row items-center gap-1
      ${className}
    `}>
      <Text className={`${getTextVariantStyles()} text-xs font-medium`}>
        {label}
      </Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} className="ml-1">
          <Text className={`${getTextVariantStyles()} text-sm`}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}
