import React from 'react';
import { View, Text, Image } from 'react-native';
import { BrandColors } from '@/constants/theme';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  imageUri?: string;
  name?: string;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({
  imageUri,
  name,
  size = 'md',
  className = '',
}: AvatarProps) {
  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'w-8 h-8';
      case 'md':
        return 'w-12 h-12';
      case 'lg':
        return 'w-16 h-16';
      case 'xl':
        return 'w-24 h-24';
      default:
        return 'w-12 h-12';
    }
  };

  const getTextSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'text-xs';
      case 'md':
        return 'text-base';
      case 'lg':
        return 'text-xl';
      case 'xl':
        return 'text-3xl';
      default:
        return 'text-base';
    }
  };

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <View
      className={`
        ${getSizeStyles()}
        rounded-full overflow-hidden bg-primary/10
        items-center justify-center
        ${className}
      `}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          className="w-full h-full"
          resizeMode="cover"
        />
      ) : (
        <Text className={`${getTextSizeStyles()} font-semibold`} style={{ color: BrandColors.primary }}>
          {name ? getInitials(name) : '?'}
        </Text>
      )}
    </View>
  );
}
