import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Tag, Avatar, Button } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { applicationAPI } from '@/services/applications';

export default function ApplicantInfoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const applicantId = params.applicantId as string;

  console.log('=== ApplicantInfoScreen ===');
  console.log('Params received:', params);
  console.log('ApplicantId extracted:', applicantId);
  console.log('ApplicantId type:', typeof applicantId);

  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState<string | null>('bio');

  useEffect(() => {
    if (applicantId) {
      loadApplicationData();
    } else {
      console.error('No applicantId provided!');
      Alert.alert('Error', 'No applicant ID provided');
      setLoading(false);
    }
  }, [applicantId]);

  const loadApplicationData = async () => {
    try {
      setLoading(true);
      console.log('Loading application data for ID:', applicantId);
      const data = await applicationAPI.getApplicationById(applicantId);
      console.log('Application data received:', data);
      setApplication(data);
    } catch (error: any) {
      console.error('Error loading application:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      Alert.alert('Error', error.message || 'Failed to load applicant details');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleWhatsApp = (phone: string) => {
    const phoneNumber = phone.replace(/\D/g, '');
    Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
  };

  const handleScheduleInterview = () => {
    Alert.alert('Schedule Interview', 'Interview scheduling feature coming soon!');
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const getStatusLabel = (status: string) => {
    const labels: any = {
      pending: 'Pending',
      reviewing: 'Under Review',
      shortlisted: 'Shortlisted',
      rejected: 'Rejected',
      accepted: 'Accepted',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color={BrandColors.primary} />
        <Text className="text-textSecondary mt-4">Loading applicant details...</Text>
      </View>
    );
  }

  if (!application) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Ionicons name="alert-circle-outline" size={64} color={BrandColors.textMuted} />
        <Text className="text-textPrimary text-lg font-semibold mt-4">Application Not Found</Text>
        <Button title="Go Back" onPress={() => router.back()} className="mt-4" />
      </View>
    );
  }

  const matchScore = Math.floor(Math.random() * 20) + 80; // Placeholder for AI match score

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 pt-12 pb-5 border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center -ml-2">
            <Ionicons name="arrow-back" size={26} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text className="text-textPrimary text-xl font-bold">
            Applicant Profile
          </Text>
          <TouchableOpacity className="w-10 h-10 items-center justify-center -mr-2">
            <Ionicons name="share-outline" size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Candidate Header Card */}
        <View className="bg-white mx-6 mt-5 rounded-3xl p-6 shadow-sm">
          <View className="flex-row items-center mb-5">
            {/* Large Avatar */}
            <View className="bg-primary/10 w-20 h-20 rounded-2xl items-center justify-center mr-4">
              <Text className="text-primary text-2xl font-bold">
                {application.applicant_info?.name?.split(' ').map((n: string) => n[0]).join('') || 'NA'}
              </Text>
            </View>
            
            <View className="flex-1">
              <Text className="text-textPrimary text-2xl font-bold mb-1">
                {application.applicant_info?.name || 'Unknown'}
              </Text>
              <Text className="text-textSecondary text-sm mb-2">
                {application.job_description?.title || 'Position'}
              </Text>
              <View className="flex-row flex-wrap gap-3">
                <View className="flex-row items-center gap-1">
                  <Ionicons name="location" size={15} color={BrandColors.textMuted} />
                  <Text className="text-textMuted text-xs">Remote</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Ionicons name="briefcase" size={15} color={BrandColors.textMuted} />
                  <Text className="text-textMuted text-xs">{application.applicant_info?.experience_years || 0} years</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Contact Buttons - 2x2 Grid */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <TouchableOpacity 
                onPress={() => handleCall(application.applicant_info?.phone || '')}
                className="flex-1 bg-green-50 rounded-2xl py-3.5 flex-row items-center justify-center gap-2"
              >
                <Ionicons name="call" size={20} color="#10B981" />
                <Text className="text-green-600 font-semibold">Call</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => handleWhatsApp(application.applicant_info?.phone || '')}
                className="flex-1 bg-emerald-50 rounded-2xl py-3.5 flex-row items-center justify-center gap-2"
              >
                <Ionicons name="logo-whatsapp" size={20} color="#059669" />
                <Text className="text-emerald-600 font-semibold">WhatsApp</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row gap-3">
              <TouchableOpacity 
                onPress={() => handleEmail(application.applicant_info?.email || '')}
                className="flex-1 bg-blue-50 rounded-2xl py-3.5 flex-row items-center justify-center gap-2"
              >
                <Ionicons name="mail" size={20} color="#3B82F6" />
                <Text className="text-blue-600 font-semibold">Email</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleScheduleInterview}
                className="flex-1 bg-purple-50 rounded-2xl py-3.5 flex-row items-center justify-center gap-2"
              >
                <Ionicons name="calendar" size={20} color={BrandColors.secondary} />
                <Text className="text-secondary font-semibold">Interview</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View className="px-6 py-5">
          {/* Status & Match Score */}
          <View className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-3xl p-6 mb-5">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-textMuted text-sm mb-1">Application Status</Text>
                <View className="bg-blue-100 px-4 py-2 rounded-full">
                  <Text className="text-blue-700 font-semibold">{getStatusLabel(application.status)}</Text>
                </View>
              </View>
              <View className="items-end">
                <Text className="text-textMuted text-sm mb-1">Match Score</Text>
                <Text className="text-4xl font-bold text-green-600">{matchScore}%</Text>
              </View>
            </View>
            <View className="flex-row items-center gap-2 mt-2">
              <Ionicons name="time-outline" size={16} color={BrandColors.textMuted} />
              <Text className="text-textMuted text-sm">Applied {application.appliedDate || new Date(application.appliedAt).toLocaleDateString()}</Text>
            </View>
          </View>

          {/* Bio */}
          <View className="bg-white rounded-3xl p-6 mb-5 shadow-sm">
            <TouchableOpacity
              onPress={() => toggleSection('bio')}
              className="flex-row justify-between items-center mb-4"
            >
              <View className="flex-row items-center gap-2">
                <View className="w-10 h-10 bg-purple-50 rounded-xl items-center justify-center">
                  <Ionicons name="person" size={22} color={BrandColors.secondary} />
                </View>
                <Text className="text-textPrimary text-lg font-bold">
                  About
                </Text>
              </View>
              <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center">
                <Ionicons
                  name={expandedSection === 'bio' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={BrandColors.textPrimary}
                />
              </View>
            </TouchableOpacity>

            {expandedSection === 'bio' && (
              <View className="bg-gray-50 rounded-2xl p-4 mt-2">
                <Text className="text-textSecondary text-base leading-6">
                  {application.cover_letter?.text || 'No cover letter provided.'}
                </Text>
              </View>
            )}
          </View>

          {/* Work Experience */}
          <View className="bg-white rounded-3xl p-6 mb-5 shadow-sm">
            <TouchableOpacity
              onPress={() => toggleSection('experience')}
              className="flex-row justify-between items-center mb-4"
            >
              <View className="flex-row items-center gap-2">
                <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center">
                  <Ionicons name="briefcase" size={22} color={BrandColors.primary} />
                </View>
                <Text className="text-textPrimary text-lg font-bold">
                  Work Experience
                </Text>
              </View>
              <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center">
                <Ionicons
                  name={expandedSection === 'experience' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={BrandColors.textPrimary}
                />
              </View>
            </TouchableOpacity>

            {expandedSection === 'experience' && (
              <View className="gap-4 pt-2">
                <View className="bg-gray-50 p-4 rounded-2xl">
                  <Text className="text-textPrimary text-base font-bold mb-1">
                    Experience
                  </Text>
                  <Text className="text-primary font-semibold mb-1">
                    {application.applicant_info?.experience_years || 0} years of professional experience
                  </Text>
                  <Text className="text-textMuted text-xs mb-2">
                    Education: {application.applicant_info?.education || 'Not specified'}
                  </Text>
                  <Text className="text-textSecondary text-sm leading-5">
                    Applied for: {application.job_description?.title || 'Position'}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Education */}
          <View className="bg-white rounded-3xl p-6 mb-5 shadow-sm">
            <TouchableOpacity
              onPress={() => toggleSection('education')}
              className="flex-row justify-between items-center mb-4"
            >
              <View className="flex-row items-center gap-2">
                <View className="w-10 h-10 bg-indigo-50 rounded-xl items-center justify-center">
                  <Ionicons name="school" size={22} color="#6366F1" />
                </View>
                <Text className="text-textPrimary text-lg font-bold">
                  Education
                </Text>
              </View>
              <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center">
                <Ionicons
                  name={expandedSection === 'education' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={BrandColors.textPrimary}
                />
              </View>
            </TouchableOpacity>

            {expandedSection === 'education' && (
              <View className="gap-3 pt-2">
                <View className="bg-gray-50 p-4 rounded-2xl">
                  <Text className="text-textPrimary text-base font-bold mb-1">
                    {application.applicant_info?.education || 'Not specified'}
                  </Text>
                  <Text className="text-indigo-600 font-semibold mb-1">
                    Education Background
                  </Text>
                  <Text className="text-textMuted text-xs">
                    Experience: {application.applicant_info?.experience_years || 0} years
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Achievements */}
          <View className="bg-white rounded-3xl p-6 mb-5 shadow-sm">
            <TouchableOpacity
              onPress={() => toggleSection('achievements')}
              className="flex-row justify-between items-center mb-4"
            >
              <View className="flex-row items-center gap-2">
                <View className="w-10 h-10 bg-yellow-50 rounded-xl items-center justify-center">
                  <Ionicons name="trophy" size={22} color="#EAB308" />
                </View>
                <Text className="text-textPrimary text-lg font-bold">
                  Achievements
                </Text>
              </View>
              <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center">
                <Ionicons
                  name={expandedSection === 'achievements' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={BrandColors.textPrimary}
                />
              </View>
            </TouchableOpacity>

            {expandedSection === 'achievements' && (
              <View className="gap-3 pt-2">
                <View className="flex-row gap-3 bg-gray-50 p-3 rounded-xl">
                  <View className="w-6 h-6 bg-yellow-100 rounded-full items-center justify-center mt-0.5">
                    <Ionicons name="star" size={16} color="#EAB308" />
                  </View>
                  <Text className="flex-1 text-textSecondary text-sm leading-5">
                    {application.applicant_info?.experience_years || 0} years of experience in {application.job_description?.title || 'the field'}
                  </Text>
                </View>
                {application.applicant_info?.skills_listed && application.applicant_info.skills_listed.length > 0 && (
                  <View className="flex-row gap-3 bg-gray-50 p-3 rounded-xl">
                    <View className="w-6 h-6 bg-yellow-100 rounded-full items-center justify-center mt-0.5">
                      <Ionicons name="star" size={16} color="#EAB308" />
                    </View>
                    <Text className="flex-1 text-textSecondary text-sm leading-5">
                      Proficient in {application.applicant_info.skills_listed.join(', ')}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Skills */}
          <View className="bg-white rounded-3xl p-6 mb-5 shadow-sm">
            <View className="flex-row items-center gap-2 mb-4">
              <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center">
                <Ionicons name="code-slash" size={22} color="#3B82F6" />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                Skills
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {application.applicant_info?.skills_listed && application.applicant_info.skills_listed.length > 0 ? (
                application.applicant_info.skills_listed.map((skill: string, index: number) => (
                  <View key={`skill-${index}`} className="bg-purple-50 px-4 py-2 rounded-full">
                    <Text className="text-secondary text-sm font-medium">
                      {skill}
                    </Text>
                  </View>
                ))
              ) : (
                <Text className="text-textMuted">No skills listed</Text>
              )}
            </View>
          </View>

          {/* Links & Documents */}
          <View className="bg-white rounded-3xl p-6 mb-5 shadow-sm">
            <View className="flex-row items-center gap-2 mb-4">
              <View className="w-10 h-10 bg-indigo-50 rounded-xl items-center justify-center">
                <Ionicons name="document-text" size={22} color="#6366F1" />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                Documents & Links
              </Text>
            </View>

            <TouchableOpacity className="flex-row items-center justify-between mb-4 bg-gray-50 p-4 rounded-2xl">
              <View className="flex-row items-center gap-3">
                <View className="w-12 h-12 bg-blue-100 rounded-xl items-center justify-center">
                  <Ionicons name="document-text" size={24} color="#3B82F6" />
                </View>
                <Text className="text-textPrimary font-semibold">Resume.pdf</Text>
              </View>
              <View className="w-9 h-9 bg-blue-50 rounded-full items-center justify-center">
                <Ionicons name="document-text-outline" size={20} color="#3B82F6" />
              </View>
            </TouchableOpacity>

            {application.github_profile?.url && (
              <TouchableOpacity 
                onPress={() => Linking.openURL(application.github_profile.url)}
                className="flex-row items-center justify-between mb-4 bg-gray-50 p-4 rounded-2xl"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-12 h-12 bg-gray-800 rounded-xl items-center justify-center">
                    <Ionicons name="logo-github" size={24} color="#FFFFFF" />
                  </View>
                  <Text className="text-textPrimary font-semibold">GitHub Profile</Text>
                </View>
                <View className="w-9 h-9 bg-gray-200 rounded-full items-center justify-center">
                  <Ionicons name="open-outline" size={20} color={BrandColors.textPrimary} />
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Contact Information */}
          <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm">
            <View className="flex-row items-center gap-2 mb-4">
              <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center">
                <Ionicons name="mail" size={22} color={BrandColors.primary} />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                Contact Information
              </Text>
            </View>

            <View className="gap-3">
              <View className="flex-row items-center gap-3 bg-gray-50 p-4 rounded-2xl">
                <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                  <Ionicons name="mail" size={20} color={BrandColors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-textMuted text-xs mb-1">Email</Text>
                  <Text className="text-textPrimary font-semibold">{application.applicant_info?.email || 'N/A'}</Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3 bg-gray-50 p-4 rounded-2xl">
                <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
                  <Ionicons name="call" size={20} color="#10B981" />
                </View>
                <View className="flex-1">
                  <Text className="text-textMuted text-xs mb-1">Phone</Text>
                  <Text className="text-textPrimary font-semibold">{application.applicant_info?.phone || 'N/A'}</Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3 bg-gray-50 p-4 rounded-2xl">
                <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
                  <Ionicons name="location" size={20} color={BrandColors.secondary} />
                </View>
                <View className="flex-1">
                  <Text className="text-textMuted text-xs mb-1">Location</Text>
                  <Text className="text-textPrimary font-semibold">Remote</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
