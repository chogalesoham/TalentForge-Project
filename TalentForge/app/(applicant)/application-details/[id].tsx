import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Linking } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { applicationAPI } from '@/services/applications';

export default function ApplicationDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const applicationId = params.id as string;

  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplicationDetails();
  }, [applicationId]);

  const loadApplicationDetails = async () => {
    try {
      setLoading(true);
      const data = await applicationAPI.getApplicationById(applicationId);
      setApplication(data);
    } catch (error) {
      console.error('Error loading application details:', error);
      Alert.alert('Error', 'Failed to load application details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return BrandColors.warning;
      case 'reviewing': return BrandColors.info;
      case 'shortlisted': return BrandColors.success;
      case 'rejected': return BrandColors.error;
      case 'accepted': return BrandColors.success;
      default: return BrandColors.textSecondary;
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color={BrandColors.primary} />
        <Text className="text-textSecondary mt-4">Loading details...</Text>
      </View>
    );
  }

  if (!application) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Ionicons name="alert-circle-outline" size={64} color={BrandColors.textMuted} />
        <Text className="text-textPrimary text-lg font-semibold mt-4">Application Not Found</Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          className="mt-4"
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white border-b border-border px-6 pt-12 pb-4">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text className="text-textPrimary text-xl font-bold ml-4">
            Application Details
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 py-6">
        {/* Status Banner */}
        <Card className="mb-6" style={{ backgroundColor: `${getStatusColor(application.status)}10` }}>
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-textSecondary text-sm mb-1">Application Status</Text>
              <Text 
                className="text-xl font-bold"
                style={{ color: getStatusColor(application.status) }}
              >
                {getStatusLabel(application.status)}
              </Text>
            </View>
            <View 
              className="w-16 h-16 rounded-full items-center justify-center"
              style={{ backgroundColor: getStatusColor(application.status) }}
            >
              <Ionicons 
                name={
                  application.status === 'shortlisted' ? 'checkmark-circle' :
                  application.status === 'rejected' ? 'close-circle' :
                  application.status === 'accepted' ? 'checkmark-done-circle' :
                  'time'
                } 
                size={32} 
                color="white" 
              />
            </View>
          </View>
        </Card>

        {/* Job Information */}
        <Card className="mb-6">
          <Text className="text-textPrimary text-lg font-bold mb-4">Job Information</Text>
          
          <View className="gap-3">
            <View>
              <Text className="text-textSecondary text-sm mb-1">Position</Text>
              <Text className="text-textPrimary text-base font-semibold">
                {application.job_description?.title || 'N/A'}
              </Text>
            </View>

            <View>
              <Text className="text-textSecondary text-sm mb-1">Company</Text>
              <Text className="text-textPrimary text-base font-semibold">
                {application.job_description?.company || 'N/A'}
              </Text>
            </View>

            <View>
              <Text className="text-textSecondary text-sm mb-1">Experience Required</Text>
              <Text className="text-textPrimary text-base">
                {application.job_description?.experience_required || 'Not specified'}
              </Text>
            </View>

            {application.job_description?.required_skills && application.job_description.required_skills.length > 0 && (
              <View>
                <Text className="text-textSecondary text-sm mb-2">Required Skills</Text>
                <View className="flex-row flex-wrap gap-2">
                  {application.job_description.required_skills.map((skill: string, index: number) => (
                    <View key={index} className="bg-primary/10 px-3 py-1.5 rounded-full">
                      <Text className="text-primary text-xs font-medium">{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </Card>

        {/* Your Application Info */}
        <Card className="mb-6">
          <Text className="text-textPrimary text-lg font-bold mb-4">Your Application</Text>
          
          <View className="gap-3">
            <View>
              <Text className="text-textSecondary text-sm mb-1">Full Name</Text>
              <Text className="text-textPrimary text-base">
                {application.applicant_info?.name || 'N/A'}
              </Text>
            </View>

            <View>
              <Text className="text-textSecondary text-sm mb-1">Email</Text>
              <Text className="text-textPrimary text-base">
                {application.applicant_info?.email || 'N/A'}
              </Text>
            </View>

            <View>
              <Text className="text-textSecondary text-sm mb-1">Phone</Text>
              <Text className="text-textPrimary text-base">
                {application.applicant_info?.phone || 'N/A'}
              </Text>
            </View>

            <View>
              <Text className="text-textSecondary text-sm mb-1">Experience</Text>
              <Text className="text-textPrimary text-base">
                {application.applicant_info?.experience_years || 0} years
              </Text>
            </View>

            <View>
              <Text className="text-textSecondary text-sm mb-1">Education</Text>
              <Text className="text-textPrimary text-base">
                {application.applicant_info?.education || 'N/A'}
              </Text>
            </View>

            {application.applicant_info?.skills_listed && application.applicant_info.skills_listed.length > 0 && (
              <View>
                <Text className="text-textSecondary text-sm mb-2">Your Skills</Text>
                <View className="flex-row flex-wrap gap-2">
                  {application.applicant_info.skills_listed.map((skill: string, index: number) => (
                    <View key={index} className="bg-secondary/10 px-3 py-1.5 rounded-full">
                      <Text className="text-secondary text-xs font-medium">{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View>
              <Text className="text-textSecondary text-sm mb-1">Applied On</Text>
              <Text className="text-textPrimary text-base">
                {application.appliedDate || new Date(application.appliedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </Card>

        {/* Cover Letter */}
        {application.cover_letter?.text && (
          <Card className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">Cover Letter</Text>
            <Text className="text-textSecondary text-base leading-6">
              {application.cover_letter.text}
            </Text>
          </Card>
        )}

        {/* Additional Links */}
        {application.github_profile?.url && (
          <Card className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">Additional Information</Text>
            <TouchableOpacity 
              onPress={() => Linking.openURL(application.github_profile.url)}
              className="flex-row items-center gap-2"
            >
              <Ionicons name="logo-github" size={20} color={BrandColors.textSecondary} />
              <Text className="text-primary text-base">View GitHub Profile</Text>
              <Ionicons name="open-outline" size={16} color={BrandColors.primary} />
            </TouchableOpacity>
          </Card>
        )}

        {/* Resume */}
        <Card className="mb-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="w-12 h-12 bg-primary/10 rounded-button items-center justify-center">
                <Ionicons name="document-text" size={24} color={BrandColors.primary} />
              </View>
              <View>
                <Text className="text-textPrimary font-semibold">Resume</Text>
                <Text className="text-textSecondary text-sm">Submitted with application</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Actions */}
        <View className="mb-8">
          <Button
            title="Back to Profile"
            variant="outline"
            fullWidth
            onPress={() => router.back()}
            icon={<Ionicons name="arrow-back" size={18} color={BrandColors.primary} />}
          />
        </View>
      </ScrollView>
    </View>
  );
}
