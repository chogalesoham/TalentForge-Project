/**
 * TalentForge Design System - Modern Gradient Theme
 * Brand colors and theme configuration
 */

import { Platform } from 'react-native';

// TalentForge Brand Colors - Modern Gradient Theme
export const BrandColors = {
  primary: '#3B9DFF',       // Electric Blue
  primaryDark: '#2B7DD9',   // Darker Blue
  secondary: '#6B5EFF',     // Soft Indigo/Violet
  secondaryDark: '#5B4EDF', // Darker Indigo
  background: '#FFFFFF',     // White
  surface: '#F6F7F9',       // Soft Gray
  surfaceLight: '#FAFBFC',  // Lighter Gray
  textPrimary: '#1A1D26',   // Almost Black
  textSecondary: '#6B7280', // Medium Gray
  textMuted: '#9CA3AF',     // Light Gray
  border: '#E5E7EB',        // Border Gray
  borderLight: '#F0F1F3',   // Light Border
  success: '#10B981',       // Green
  successLight: '#D1FAE5',  // Light Green
  warning: '#F59E0B',       // Orange
  warningLight: '#FEF3C7',  // Light Orange
  error: '#EF4444',         // Red
  errorLight: '#FEE2E2',    // Light Red
  
  // Gradient Colors
  gradientStart: '#6B5EFF',
  gradientMiddle: '#3B9DFF',
  gradientEnd: '#2B7DD9',
};

export const Colors = {
  light: {
    text: BrandColors.textPrimary,
    textSecondary: BrandColors.textSecondary,
    background: BrandColors.background,
    surface: BrandColors.surface,
    tint: BrandColors.primary,
    icon: BrandColors.textSecondary,
    tabIconDefault: BrandColors.textSecondary,
    tabIconSelected: BrandColors.primary,
    border: BrandColors.border,
    primary: BrandColors.primary,
    secondary: BrandColors.secondary,
    success: BrandColors.success,
    warning: BrandColors.warning,
    error: BrandColors.error,
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#151718',
    surface: '#1F2937',
    tint: BrandColors.primary,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: BrandColors.primary,
    border: '#374151',
    primary: BrandColors.primary,
    secondary: BrandColors.secondary,
    success: BrandColors.success,
    warning: BrandColors.warning,
    error: BrandColors.error,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
