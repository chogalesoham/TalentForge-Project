import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandColors } from '@/constants/theme';

interface GradientBackgroundProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'soft';
  className?: string;
}

export function GradientBackground({ 
  children, 
  variant = 'primary',
  className = '' 
}: GradientBackgroundProps) {
  const getColors = () => {
    switch (variant) {
      case 'primary':
        return [BrandColors.gradientStart, BrandColors.gradientMiddle, BrandColors.gradientEnd];
      case 'secondary':
        return [BrandColors.secondary, BrandColors.primary];
      case 'soft':
        return ['#F6F7F9', '#FAFBFC'];
      default:
        return [BrandColors.gradientStart, BrandColors.gradientEnd];
    }
  };

  return (
    <LinearGradient
      colors={getColors()}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={className}
    >
      {children}
    </LinearGradient>
  );
}
