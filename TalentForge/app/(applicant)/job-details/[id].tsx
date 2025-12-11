import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button, Tag, Card } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { jobAPI } from '@/services/jobs';

export default function JobDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const jobId = params.id as string;
  
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobDetails();
  }, [jobId]);

  const loadJobDetails = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getJobById(jobId);
      setJob(response);
    } catch (error: any) {
      console.error('Error loading job details:', error);
      Alert.alert('Error', 'Failed to load job details. Please try again.');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-surface items-center justify-center">
        <ActivityIndicator size="large" color={BrandColors.primary} />
        <Text className="text-textSecondary mt-4">Loading job details...</Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View className="flex-1 bg-surface items-center justify-center">
        <Ionicons name="alert-circle-outline" size={64} color={BrandColors.textMuted} />
        <Text className="text-textMuted text-lg mt-4">Job not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-primary font-semibold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const companyInitials = job.company
    ?.split(' ')
    .map((word: string) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'TC';

  return (
    <View className="flex-1 bg-surface">
      {/* Header */}
      <View className="bg-white px-6 pt-12 pb-4" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 }}>
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <View className="w-10 h-10 bg-surface rounded-full items-center justify-center">
              <Ionicons name="arrow-back" size={20} color={BrandColors.textPrimary} />
            </View>
          </TouchableOpacity>
          <View className="flex-row gap-3">
            <TouchableOpacity>
              <View className="w-10 h-10 bg-surface rounded-full items-center justify-center">
                <Ionicons name="share-outline" size={20} color={BrandColors.textPrimary} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity>
              <View className="w-10 h-10 bg-primary/10 rounded-full items-center justify-center">
                <Ionicons name="bookmark-outline" size={20} color={BrandColors.primary} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6">
          {/* Company Badge */}
          <LinearGradient
            colors={[BrandColors.gradientStart, BrandColors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-20 h-20 rounded-3xl items-center justify-center mb-5"
            style={{ shadowColor: BrandColors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8 }}
          >
            <Text className="text-white text-2xl font-bold">{companyInitials}</Text>
          </LinearGradient>

          {/* Job Title */}
          <Text className="text-textPrimary text-3xl font-bold mb-3">
            {job.title}
          </Text>

          {/* Company Info */}
          <Text className="text-textSecondary text-base font-medium mb-5">
            {job.company}
          </Text>

          {/* Quick Info */}
          <View className="flex-row flex-wrap gap-3 mb-6">
            <View className="flex-row items-center bg-white px-4 py-3 rounded-2xl gap-2 border border-gray-100" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}>
              <Ionicons name="location" size={18} color={BrandColors.primary} />
              <Text className="text-textPrimary text-sm font-semibold">{job.location || 'Not specified'}</Text>
            </View>
            <View className="flex-row items-center bg-white px-4 py-3 rounded-2xl gap-2 border border-gray-100" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}>
              <Ionicons name="cash" size={18} color={BrandColors.secondary} />
              <Text className="text-textPrimary text-sm font-semibold">{job.salary || 'Negotiable'}</Text>
            </View>
            <View className="flex-row items-center bg-white px-4 py-3 rounded-2xl gap-2 border border-gray-100" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}>
              <Ionicons name="briefcase" size={18} color={BrandColors.primary} />
              <Text className="text-textPrimary text-sm font-semibold">{job.type || 'Full-time'}</Text>
            </View>
            <View className="flex-row items-center bg-white px-4 py-3 rounded-2xl gap-2 border border-gray-100" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}>
              <Ionicons name="time" size={18} color={BrandColors.secondary} />
              <Text className="text-textPrimary text-sm font-semibold">{job.experience || 'Not specified'}</Text>
            </View>
          </View>

          {/* Stats Card */}
          <LinearGradient
            colors={['#FFFFFF', '#F8F9FF']}
            className="mb-6 p-5 rounded-large border border-primary/10"
            style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 8 }}
          >
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-primary font-bold text-2xl mb-1">
                  {job.applicants?.length || 0}
                </Text>
                <Text className="text-textSecondary text-xs font-medium">Applicants</Text>
              </View>
              <View className="w-px bg-gray-200" />
              <View className="items-center">
                <Text className="text-secondary font-bold text-base mb-1">
                  {job.postedDate || 'Recently'}
                </Text>
                <Text className="text-textSecondary text-xs font-medium">Posted</Text>
              </View>
              <View className="w-px bg-gray-200" />
              <View className="items-center">
                <Text className="text-primary font-bold text-base mb-1">
                  {job.deadline ? new Date(job.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Open'}
                </Text>
                <Text className="text-textSecondary text-xs font-medium">Deadline</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Required Skills */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Required Skills
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(job.skills && Array.isArray(job.skills) && job.skills.length > 0) ? (
                job.skills.map((skill: string, index: number) => (
                  <Tag key={index} label={skill} variant="primary" />
                ))
              ) : (
                <Text className="text-textSecondary text-sm">No specific skills listed</Text>
              )}
            </View>
          </View>

          {/* Job Description */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Job Description
            </Text>
            <Text className="text-textSecondary text-base leading-6">
              {job.description || 'No description available'}
            </Text>
          </View>

          {/* About Company */}
          {job.companyDescription && (
            <View className="mb-6">
              <Text className="text-textPrimary text-lg font-bold mb-3">
                About {job.company}
              </Text>
              <Text className="text-textSecondary text-base leading-6">
                {job.companyDescription}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="bg-white px-6 py-5" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.05, shadowRadius: 8 }}>
        <Button
          title="Apply Now"
          onPress={() => router.push(`/(applicant)/apply/${jobId}`)}
          variant="gradient"
          size="lg"
          fullWidth
          icon={<Ionicons name="paper-plane" size={20} color="#FFFFFF" />}
        />
      </View>
    </View>
  );
}
