import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type StatusType = 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          bg: 'bg-warning/10',
          text: 'text-warning',
          icon: 'time-outline' as keyof typeof Ionicons.glyphMap,
          label: 'Pending',
        };
      case 'reviewed':
        return {
          bg: 'bg-blue-500/10',
          text: 'text-blue-600',
          icon: 'eye-outline' as keyof typeof Ionicons.glyphMap,
          label: 'Reviewed',
        };
      case 'shortlisted':
        return {
          bg: 'bg-success/10',
          text: 'text-success',
          icon: 'checkmark-circle-outline' as keyof typeof Ionicons.glyphMap,
          label: 'Shortlisted',
        };
      case 'rejected':
        return {
          bg: 'bg-error/10',
          text: 'text-error',
          icon: 'close-circle-outline' as keyof typeof Ionicons.glyphMap,
          label: 'Rejected',
        };
      case 'accepted':
        return {
          bg: 'bg-success/20',
          text: 'text-success',
          icon: 'checkmark-done-circle' as keyof typeof Ionicons.glyphMap,
          label: 'Accepted',
        };
      default:
        return {
          bg: 'bg-surface',
          text: 'text-textSecondary',
          icon: 'help-circle-outline' as keyof typeof Ionicons.glyphMap,
          label: 'Unknown',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <View className={`flex-row items-center px-3 py-1.5 rounded-full ${config.bg} ${className}`}>
      <Ionicons name={config.icon} size={14} color={config.text.includes('error') ? '#EF4444' : config.text.includes('success') ? '#10B981' : config.text.includes('warning') ? '#F59E0B' : '#3B82F6'} />
      <Text className={`ml-1.5 text-xs font-semibold ${config.text}`}>
        {config.label}
      </Text>
    </View>
  );
}
