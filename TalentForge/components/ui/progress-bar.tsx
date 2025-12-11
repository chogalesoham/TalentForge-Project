import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

interface ProgressBarProps {
  label: string;
  value: number;
  maxValue?: number;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  showPercentage?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  className?: string;
}

export function ProgressBar({
  label,
  value,
  maxValue = 100,
  color = 'primary',
  showPercentage = true,
  icon,
  className = '',
}: ProgressBarProps) {
  const percentage = Math.min((value / maxValue) * 100, 100);

  const getColor = () => {
    switch (color) {
      case 'primary':
        return BrandColors.primary;
      case 'secondary':
        return BrandColors.secondary;
      case 'success':
        return BrandColors.success;
      case 'warning':
        return BrandColors.warning;
      default:
        return BrandColors.primary;
    }
  };

  return (
    <View className={className}>
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1">
          {icon && (
            <Ionicons name={icon} size={16} color={BrandColors.textSecondary} style={{ marginRight: 6 }} />
          )}
          <Text className="text-textPrimary text-sm font-medium">{label}</Text>
        </View>
        {showPercentage && (
          <Text className="text-textSecondary text-sm font-bold">
            {Math.round(percentage)}%
          </Text>
        )}
      </View>
      <View className="h-2 bg-surface rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{
            width: `${percentage}%`,
            backgroundColor: getColor(),
          }}
        />
      </View>
    </View>
  );
}
