import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Card, Chip, Avatar } from '@/components/ui';
import { BrandColors } from '@/constants/theme';

interface ShortlistedCandidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  experience: string;
  skills: string[];
  finalScore: number;
  skillsMatch: number;
  resumeUrl: string;
  githubUrl?: string;
  linkedinUrl?: string;
}

const SHORTLISTED_CANDIDATES: ShortlistedCandidate[] = [
  {
    id: '1',
    name: 'Mike Johnson',
    email: 'mike.j@example.com',
    phone: '+1 234 567 8900',
    experience: '7 years',
    skills: ['React Native', 'TypeScript', 'GraphQL', 'AWS', 'Docker'],
    finalScore: 95,
    skillsMatch: 92,
    resumeUrl: 'https://example.com/resume1.pdf',
    githubUrl: 'https://github.com/mikej',
    linkedinUrl: 'https://linkedin.com/in/mikej',
  },
  {
    id: '2',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8901',
    experience: '5 years',
    skills: ['React Native', 'TypeScript', 'Redux', 'Firebase', 'Node.js'],
    finalScore: 92,
    skillsMatch: 88,
    resumeUrl: 'https://example.com/resume2.pdf',
    githubUrl: 'https://github.com/johndoe',
    linkedinUrl: 'https://linkedin.com/in/johndoe',
  },
  {
    id: '3',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+1 234 567 8902',
    experience: '4 years',
    skills: ['React Native', 'JavaScript', 'REST APIs', 'MongoDB'],
    finalScore: 85,
    skillsMatch: 78,
    resumeUrl: 'https://example.com/resume3.pdf',
    githubUrl: 'https://github.com/janesmith',
  },
];

export default function FinalShortlistScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams();

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleWhatsApp = (phone: string) => {
    Linking.openURL(`whatsapp://send?phone=${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}?subject=Interview Invitation&body=Hi, we would like to schedule an interview with you.`);
  };

  const handleScheduleInterview = (candidateId: string) => {
    // Navigate to interview scheduling screen
    console.log('Schedule interview for:', candidateId);
  };

  const handleViewResume = (url: string) => {
    Linking.openURL(url);
  };

  const handleViewGitHub = (url?: string) => {
    if (url) Linking.openURL(url);
  };

  return (
    <View className="flex-1 bg-surface">
      {/* Header */}
      <LinearGradient
        colors={[BrandColors.gradientStart, BrandColors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-6 pt-12 pb-6"
      >
        <View className="flex-row items-center mb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 bg-white/20 rounded-full items-center justify-center backdrop-blur mr-4"
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">
              Final Shortlist
            </Text>
            <Text className="text-white/90 text-sm">
              {SHORTLISTED_CANDIDATES.length} top candidates selected
            </Text>
          </View>
          <TouchableOpacity className="w-10 h-10 bg-white/20 rounded-full items-center justify-center backdrop-blur">
            <Ionicons name="share-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Success Badge */}
        <View className="bg-white/20 backdrop-blur rounded-input p-4">
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-white rounded-full items-center justify-center mr-3">
              <Ionicons name="trophy" size={22} color="#F59E0B" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold text-sm mb-1">
                Best Candidates Ready
              </Text>
              <Text className="text-white/90 text-xs">
                AI has identified the top performers for this role
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-6 py-6" showsVerticalScrollIndicator={false}>
        {SHORTLISTED_CANDIDATES.map((candidate, index) => (
          <Card key={candidate.id} variant="elevated" className="mb-4">
            {/* Candidate Header */}
            <View className="flex-row items-start mb-4">
              <Avatar name={candidate.name} size="lg" className="mr-4" />
              <View className="flex-1">
                <View className="flex-row items-center mb-1">
                  <Text className="text-textPrimary text-lg font-bold mr-2">
                    {candidate.name}
                  </Text>
                  {index === 0 && (
                    <View className="w-6 h-6 bg-warning rounded-full items-center justify-center">
                      <Ionicons name="star" size={14} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <Text className="text-textSecondary text-sm mb-2">{candidate.email}</Text>
                <View className="flex-row items-center">
                  <Ionicons name="briefcase-outline" size={14} color={BrandColors.textMuted} />
                  <Text className="text-textSecondary text-xs ml-1">{candidate.experience}</Text>
                </View>
              </View>
              <View className="items-end">
                <View className="bg-success/10 px-3 py-1.5 rounded-full mb-1">
                  <Text className="text-success text-xs font-bold">Score: {candidate.finalScore}</Text>
                </View>
                <Text className="text-textMuted text-xs">{candidate.skillsMatch}% match</Text>
              </View>
            </View>

            {/* Skills */}
            <View className="flex-row flex-wrap gap-2 mb-4 pb-4 border-b border-borderLight">
              {candidate.skills.map((skill, idx) => (
                <Chip key={idx} label={skill} variant="primary" />
              ))}
            </View>

            {/* Document Links */}
            <View className="flex-row gap-2 mb-4">
              <TouchableOpacity
                onPress={() => handleViewResume(candidate.resumeUrl)}
                className="flex-1 flex-row items-center justify-center bg-primary/10 py-3 rounded-input"
              >
                <Ionicons name="document-text" size={18} color={BrandColors.primary} />
                <Text className="text-primary font-semibold text-sm ml-2">Resume</Text>
              </TouchableOpacity>
              {candidate.githubUrl && (
                <TouchableOpacity
                  onPress={() => handleViewGitHub(candidate.githubUrl)}
                  className="flex-1 flex-row items-center justify-center bg-surface py-3 rounded-input"
                >
                  <Ionicons name="logo-github" size={18} color={BrandColors.textPrimary} />
                  <Text className="text-textPrimary font-semibold text-sm ml-2">GitHub</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Action Buttons */}
            <View className="bg-surface rounded-input p-3">
              <Text className="text-textPrimary font-bold text-sm mb-3">Quick Actions</Text>
              <View className="flex-row gap-2 mb-2">
                <TouchableOpacity
                  onPress={() => handleCall(candidate.phone)}
                  className="flex-1 flex-row items-center justify-center bg-white border-2 border-primary py-3 rounded-input"
                >
                  <Ionicons name="call" size={18} color={BrandColors.primary} />
                  <Text className="text-primary font-semibold text-sm ml-2">Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleWhatsApp(candidate.phone)}
                  className="flex-1 flex-row items-center justify-center bg-white border-2 border-success py-3 rounded-input"
                >
                  <Ionicons name="logo-whatsapp" size={18} color={BrandColors.success} />
                  <Text className="text-success font-semibold text-sm ml-2">WhatsApp</Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => handleEmail(candidate.email)}
                  className="flex-1 flex-row items-center justify-center bg-white border-2 border-secondary py-3 rounded-input"
                >
                  <Ionicons name="mail" size={18} color={BrandColors.secondary} />
                  <Text className="text-secondary font-semibold text-sm ml-2">Email</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleScheduleInterview(candidate.id)}
                  className="flex-1"
                >
                  <LinearGradient
                    colors={[BrandColors.primary, BrandColors.primaryDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="flex-row items-center justify-center py-3 rounded-input"
                  >
                    <Ionicons name="calendar" size={18} color="#FFFFFF" />
                    <Text className="text-white font-semibold text-sm ml-2">Interview</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        ))}

        {/* Export Options */}
        <Card variant="elevated" className="mb-4">
          <Text className="text-textPrimary font-bold text-base mb-4">
            Export Shortlist
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-primary/10 py-3.5 rounded-input">
              <Ionicons name="document" size={20} color={BrandColors.primary} />
              <Text className="text-primary font-semibold text-sm ml-2">PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-success/10 py-3.5 rounded-input">
              <Ionicons name="grid" size={20} color={BrandColors.success} />
              <Text className="text-success font-semibold text-sm ml-2">Excel</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-secondary/10 py-3.5 rounded-input">
              <Ionicons name="share-social" size={20} color={BrandColors.secondary} />
              <Text className="text-secondary font-semibold text-sm ml-2">Share</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Stats Summary */}
        <Card variant="glass" className="mb-6">
          <Text className="text-textPrimary font-bold text-base mb-4">
            Selection Summary
          </Text>
          <View className="flex-row justify-around">
            <View className="items-center">
              <Text className="text-textPrimary text-2xl font-bold mb-1">
                {SHORTLISTED_CANDIDATES.length}
              </Text>
              <Text className="text-textSecondary text-xs">Shortlisted</Text>
            </View>
            <View className="w-px h-12 bg-borderLight" />
            <View className="items-center">
              <Text className="text-success text-2xl font-bold mb-1">
                {Math.round(SHORTLISTED_CANDIDATES.reduce((acc, c) => acc + c.finalScore, 0) / SHORTLISTED_CANDIDATES.length)}
              </Text>
              <Text className="text-textSecondary text-xs">Avg Score</Text>
            </View>
            <View className="w-px h-12 bg-borderLight" />
            <View className="items-center">
              <Text className="text-primary text-2xl font-bold mb-1">
                {Math.round(SHORTLISTED_CANDIDATES.reduce((acc, c) => acc + c.skillsMatch, 0) / SHORTLISTED_CANDIDATES.length)}%
              </Text>
              <Text className="text-textSecondary text-xs">Avg Match</Text>
            </View>
          </View>
        </Card>

        {/* Bottom Spacing */}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
