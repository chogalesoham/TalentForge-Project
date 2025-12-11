import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  className?: string;
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  color = 'primary',
  className = '',
}: StatCardProps) {
  const getColorConfig = () => {
    switch (color) {
      case 'primary':
        return {
          gradient: [BrandColors.primary, BrandColors.primaryDark],
          bg: 'bg-primary/10',
          text: 'text-primary',
        };
      case 'secondary':
        return {
          gradient: [BrandColors.secondary, BrandColors.secondaryDark],
          bg: 'bg-secondary/10',
          text: 'text-secondary',
        };
      case 'success':
        return {
          gradient: [BrandColors.success, '#059669'],
          bg: 'bg-success/10',
          text: 'text-success',
        };
      case 'warning':
        return {
          gradient: [BrandColors.warning, '#D97706'],
          bg: 'bg-warning/10',
          text: 'text-warning',
        };
      default:
        return {
          gradient: [BrandColors.primary, BrandColors.primaryDark],
          bg: 'bg-primary/10',
          text: 'text-primary',
        };
    }
  };

  const colorConfig = getColorConfig();

  return (
    <View
      className={`bg-white rounded-card p-5 ${className}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className={`w-12 h-12 rounded-2xl items-center justify-center ${colorConfig.bg}`}>
          <Ionicons name={icon} size={24} color={colorConfig.gradient[0]} />
        </View>
        {trend && (
          <View
            className={`flex-row items-center px-2 py-1 rounded-full ${
              trend.isPositive ? 'bg-success/10' : 'bg-error/10'
            }`}
          >
            <Ionicons
              name={trend.isPositive ? 'trending-up' : 'trending-down'}
              size={12}
              color={trend.isPositive ? BrandColors.success : BrandColors.error}
            />
            <Text
              className={`text-xs font-bold ml-1 ${
                trend.isPositive ? 'text-success' : 'text-error'
              }`}
            >
              {trend.value}
            </Text>
          </View>
        )}
      </View>
      <Text className="text-textPrimary text-2xl font-bold mb-1">{value}</Text>
      <Text className="text-textSecondary text-sm font-medium">{title}</Text>
    </View>
  );
}
