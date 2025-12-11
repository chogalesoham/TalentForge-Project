import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type ChipVariant = 'primary' | 'secondary' | 'success' | 'neutral' | 'outline';

interface ChipProps {
  label: string;
  variant?: ChipVariant;
  onPress?: () => void;
  onRemove?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  className?: string;
}

export function Chip({
  label,
  variant = 'neutral',
  onPress,
  onRemove,
  icon,
  selected = false,
  className = '',
}: ChipProps) {
  const getVariantStyles = () => {
    if (selected) {
      return 'bg-primary border-primary';
    }
    switch (variant) {
      case 'primary':
        return 'bg-primary/10 border-primary/30';
      case 'secondary':
        return 'bg-secondary/10 border-secondary/30';
      case 'success':
        return 'bg-success/10 border-success/30';
      case 'outline':
        return 'bg-transparent border-borderLight';
      case 'neutral':
      default:
        return 'bg-surface border-borderLight';
    }
  };

  const getTextVariantStyles = () => {
    if (selected) {
      return 'text-white';
    }
    switch (variant) {
      case 'primary':
        return 'text-primary';
      case 'secondary':
        return 'text-secondary';
      case 'success':
        return 'text-success';
      case 'outline':
        return 'text-textSecondary';
      case 'neutral':
      default:
        return 'text-textSecondary';
    }
  };

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      className={`
        flex-row items-center px-3 py-2 rounded-full border
        ${getVariantStyles()} ${className}
      `}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={14}
          color={selected ? '#FFFFFF' : '#6B7280'}
          style={{ marginRight: 4 }}
        />
      )}
      <Text className={`text-sm font-medium ${getTextVariantStyles()}`}>
        {label}
      </Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} className="ml-1.5" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="close-circle" size={16} color={selected ? '#FFFFFF' : '#9CA3AF'} />
        </TouchableOpacity>
      )}
    </Container>
  );
}
