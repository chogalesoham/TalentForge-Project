import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './card';
import { Chip } from './chip';
import { BrandColors } from '@/constants/theme';

interface JobCardProps {
  jobTitle: string;
  company: string;
  skills: string[];
  experience: string;
  location?: string;
  salary?: string;
  isSaved?: boolean;
  onPress: () => void;
  onSavePress?: () => void;
  className?: string;
}

export function JobCard({
  jobTitle,
  company,
  skills,
  experience,
  location,
  salary,
  isSaved = false,
  onPress,
  onSavePress,
  className = '',
}: JobCardProps) {
  return (
    <Card onPress={onPress} variant="elevated" className={`mb-4 ${className}`}>
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1 pr-2">
          <Text className="text-textPrimary text-lg font-bold mb-1">
            {jobTitle}
          </Text>
          <Text className="text-textSecondary text-sm font-medium">
            {company}
          </Text>
        </View>
        {onSavePress && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onSavePress();
            }}
            className="p-2 -mt-2 -mr-2"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={isSaved ? BrandColors.primary : BrandColors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Info Row */}
      <View className="flex-row items-center mb-3 gap-4">
        <View className="flex-row items-center">
          <Ionicons name="briefcase-outline" size={14} color={BrandColors.textMuted} />
          <Text className="text-textSecondary text-xs font-medium ml-1">
            {experience}
          </Text>
        </View>
        {location && (
          <View className="flex-row items-center">
            <Ionicons name="location-outline" size={14} color={BrandColors.textMuted} />
            <Text className="text-textSecondary text-xs font-medium ml-1">
              {location}
            </Text>
          </View>
        )}
        {salary && (
          <View className="flex-row items-center">
            <Ionicons name="cash-outline" size={14} color={BrandColors.textMuted} />
            <Text className="text-textSecondary text-xs font-medium ml-1">
              {salary}
            </Text>
          </View>
        )}
      </View>

      {/* Skills */}
      <View className="flex-row flex-wrap gap-2">
        {skills.slice(0, 4).map((skill, index) => (
          <Chip key={index} label={skill} variant="primary" />
        ))}
        {skills.length > 4 && (
          <Chip label={`+${skills.length - 4}`} variant="neutral" />
        )}
      </View>
    </Card>
  );
}
