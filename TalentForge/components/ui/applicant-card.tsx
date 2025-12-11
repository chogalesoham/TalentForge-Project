import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './card';
import { Chip } from './chip';
import { BrandColors } from '@/constants/theme';

interface ApplicantCardProps {
  name: string;
  email: string;
  experience: string;
  skills: string[];
  matchScore?: number;
  hasResume?: boolean;
  hasGithub?: boolean;
  appliedDate: string;
  status?: 'new' | 'reviewed' | 'shortlisted' | 'rejected';
  onPress: () => void;
  className?: string;
}

export function ApplicantCard({
  name,
  email,
  experience,
  skills,
  matchScore,
  hasResume = false,
  hasGithub = false,
  appliedDate,
  status = 'new',
  onPress,
  className = '',
}: ApplicantCardProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'new':
        return { label: 'New', color: 'bg-primary/10 text-primary' };
      case 'reviewed':
        return { label: 'Reviewed', color: 'bg-blue-500/10 text-blue-600' };
      case 'shortlisted':
        return { label: 'Shortlisted', color: 'bg-success/10 text-success' };
      case 'rejected':
        return { label: 'Rejected', color: 'bg-error/10 text-error' };
      default:
        return { label: 'New', color: 'bg-primary/10 text-primary' };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <Card onPress={onPress} variant="elevated" className={`mb-4 ${className}`}>
      {/* Header */}
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <Text className="text-textPrimary text-lg font-bold mr-2">{name}</Text>
            {matchScore && matchScore >= 80 && (
              <View className="w-6 h-6 bg-success rounded-full items-center justify-center">
                <Ionicons name="star" size={14} color="#FFFFFF" />
              </View>
            )}
          </View>
          <Text className="text-textSecondary text-sm">{email}</Text>
        </View>
        <View className={`px-3 py-1.5 rounded-full ${statusConfig.color}`}>
          <Text className={`text-xs font-bold ${statusConfig.color.split(' ')[1]}`}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* Experience & Match Score */}
      <View className="flex-row items-center gap-4 mb-3">
        <View className="flex-row items-center">
          <Ionicons name="briefcase-outline" size={14} color={BrandColors.textMuted} />
          <Text className="text-textSecondary text-xs font-medium ml-1">{experience}</Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={14} color={BrandColors.textMuted} />
          <Text className="text-textSecondary text-xs font-medium ml-1">{appliedDate}</Text>
        </View>
        {matchScore && (
          <View className="flex-row items-center">
            <Ionicons name="analytics" size={14} color={BrandColors.success} />
            <Text className="text-success text-xs font-bold ml-1">{matchScore}% match</Text>
          </View>
        )}
      </View>

      {/* Skills */}
      <View className="flex-row flex-wrap gap-2 mb-3">
        {skills.slice(0, 4).map((skill, index) => (
          <Chip key={index} label={skill} variant="primary" />
        ))}
        {skills.length > 4 && (
          <Chip label={`+${skills.length - 4}`} variant="neutral" />
        )}
      </View>

      {/* Footer */}
      <View className="flex-row items-center justify-between pt-3 border-t border-borderLight">
        <View className="flex-row items-center gap-3">
          {hasResume && (
            <View className="flex-row items-center">
              <Ionicons name="document-text" size={16} color={BrandColors.success} />
              <Text className="text-textMuted text-xs ml-1">Resume</Text>
            </View>
          )}
          {hasGithub && (
            <View className="flex-row items-center">
              <Ionicons name="logo-github" size={16} color={BrandColors.textPrimary} />
              <Text className="text-textMuted text-xs ml-1">GitHub</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          onPress={onPress}
          className="flex-row items-center px-4 py-2 bg-primary/10 rounded-full"
        >
          <Text className="text-primary text-sm font-semibold mr-1">View Details</Text>
          <Ionicons name="arrow-forward" size={14} color={BrandColors.primary} />
        </TouchableOpacity>
      </View>
    </Card>
  );
}
