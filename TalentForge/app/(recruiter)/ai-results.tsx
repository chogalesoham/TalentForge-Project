import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

const TOP_CANDIDATES = [
  {
    id: '1',
    rank: 1,
    name: 'Mike Johnson',
    email: 'mikej@example.com',
    phone: '+1-555-0123',
    experience: '6 years',
    location: 'Remote',
    skills: ['React Native', 'TypeScript', 'GraphQL', 'Node.js'],
    aiScore: 95,
    skillsMatch: 98,
    initials: 'MJ',
    summary: 'Experienced React Native developer with strong TypeScript skills and proven track record in building scalable mobile applications.',
    strengths: [
      'Expert in React Native and TypeScript',
      'Strong problem-solving skills',
      'Excellent communication',
      'Open source contributor',
    ],
    concerns: [
      'Limited experience with GraphQL subscriptions',
    ],
  },
  {
    id: '2',
    rank: 2,
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1-555-0456',
    experience: '5 years',
    location: 'San Francisco, CA',
    skills: ['React Native', 'TypeScript', 'Redux', 'Firebase'],
    aiScore: 92,
    skillsMatch: 95,
    initials: 'JD',
    summary: 'Seasoned mobile developer with expertise in state management and cloud integration.',
    strengths: [
      'Strong Redux architecture knowledge',
      'Cloud integration experience',
      'Team leadership skills',
    ],
    concerns: [
      'GraphQL experience not demonstrated',
    ],
  },
  {
    id: '3',
    rank: 3,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+1-555-0789',
    experience: '4 years',
    location: 'New York, NY',
    skills: ['React Native', 'JavaScript', 'Node.js', 'MongoDB'],
    aiScore: 88,
    skillsMatch: 90,
    initials: 'JS',
    summary: 'Full-stack mobile developer with backend expertise and solid fundamentals.',
    strengths: [
      'Full-stack capabilities',
      'Database design skills',
      'Quick learner',
    ],
    concerns: [
      'Less experience compared to others',
      'TypeScript proficiency unclear',
    ],
  },
];

export default function AIResultsScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams();

  const handleViewProfile = (candidateId: string) => {
    router.push({
      pathname: '/(recruiter)/evaluation/[applicantId]',
      params: { applicantId: candidateId }
    });
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleWhatsApp = (phone: string) => {
    const phoneNumber = phone.replace(/[^0-9]/g, '');
    Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
  };

  const handleScheduleInterview = (candidateId: string) => {
    console.log('Schedule interview for:', candidateId);
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return '#EAB308';
      case 2:
        return '#9CA3AF';
      case 3:
        return '#EA580C';
      default:
        return '#3B82F6';
    }
  };

  const getRankIcon = (rank: number): keyof typeof Ionicons.glyphMap => {
    switch (rank) {
      case 1:
        return 'trophy';
      case 2:
        return 'medal';
      case 3:
        return 'ribbon';
      default:
        return 'star';
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header with Gradient */}
      <LinearGradient
        colors={[BrandColors.secondary, BrandColors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="px-6 pt-16 pb-6"
      >
        <View className="items-center mb-4">
          <Text className="text-2xl font-bold text-white">
            AI Shortlisted Candidates
          </Text>
          <Text className="text-sm text-white/90 mt-2">
            Top {TOP_CANDIDATES.length} ranked by AI Analysis
          </Text>
        </View>

        {/* Success Badge */}
        <View className="bg-white/20 rounded-2xl p-3.5 flex-row items-center">
          <View className="w-10 h-10 bg-white rounded-full items-center justify-center mr-3">
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          </View>
          <View className="flex-1">
            <Text className="text-white font-bold text-sm">
              Analysis Complete
            </Text>
            <Text className="text-white/80 text-xs">
              All applicants evaluated
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-6 py-4" showsVerticalScrollIndicator={false}>
        {/* Candidates List */}
        {TOP_CANDIDATES.map((candidate) => (
          <TouchableOpacity
            key={candidate.id}
            onPress={() => handleViewProfile(candidate.id)}
            activeOpacity={0.7}
            className="bg-white rounded-3xl p-5 mb-5"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 16,
              elevation: 5,
            }}
          >
            {/* Rank Badge */}
            <View 
              className="absolute -top-3 -right-3 w-14 h-14 rounded-full items-center justify-center"
              style={{
                backgroundColor: getRankBadgeColor(candidate.rank),
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.25,
                shadowRadius: 6,
                elevation: 6,
              }}
            >
              <Ionicons name={getRankIcon(candidate.rank)} size={26} color="white" />
            </View>

            {/* Candidate Header */}
            <View className="flex-row items-center mb-4">
              <View className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl items-center justify-center mr-4"
                style={{
                  shadowColor: '#3B82F6',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Text className="text-2xl font-bold text-blue-600">
                  {candidate.initials}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold text-gray-900 mb-2">
                  {candidate.name}
                </Text>
                <View className="flex-row items-center flex-wrap">
                  <View className="bg-green-500 rounded-lg px-3 py-1.5 mr-2 mb-1">
                    <Text className="text-xs font-bold text-white">
                      AI Score: {candidate.aiScore}%
                    </Text>
                  </View>
                  <View className="bg-blue-500 rounded-lg px-3 py-1.5 mb-1">
                    <Text className="text-xs font-bold text-white">
                      Match: {candidate.skillsMatch}%
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Contact Info */}
            <View className="bg-gray-50 rounded-2xl p-3 mb-3">
              <View className="flex-row items-center mb-2">
                <Ionicons name="mail" size={16} color="#3B82F6" />
                <Text className="text-sm text-gray-700 ml-2 flex-1" numberOfLines={1}>
                  {candidate.email}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="call" size={16} color="#10B981" />
                <Text className="text-sm text-gray-700 ml-2">
                  {candidate.phone}
                </Text>
              </View>
            </View>

            {/* Experience & Location */}
            <View className="flex-row items-center mb-4">
              <View className="flex-row items-center flex-1 bg-blue-50 rounded-xl p-2.5">
                <Ionicons name="briefcase" size={18} color="#3B82F6" />
                <Text className="text-sm font-semibold text-blue-700 ml-2">
                  {candidate.experience}
                </Text>
              </View>
              <View className="w-3" />
              <View className="flex-row items-center flex-1 bg-purple-50 rounded-xl p-2.5">
                <Ionicons name="location" size={18} color={BrandColors.secondary} />
                <Text className="text-sm font-semibold text-purple-700 ml-2" numberOfLines={1}>
                  {candidate.location}
                </Text>
              </View>
            </View>

            {/* Skills */}
            <View className="mb-4">
              <Text className="text-sm font-bold text-gray-700 mb-2">Top Skills:</Text>
              <View className="flex-row flex-wrap">
                {candidate.skills.map((skill, idx) => (
                  <View
                    key={idx}
                    className="bg-purple-100 rounded-lg px-3 py-1.5 mr-2 mb-2"
                  >
                    <Text className="text-xs font-semibold text-purple-700">
                      {skill}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Summary */}
            <View className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-4 mb-4">
              <View className="flex-row items-center mb-2">
                <Ionicons name="sparkles" size={18} color={BrandColors.secondary} />
                <Text className="text-sm font-bold text-gray-800 ml-2">AI Summary</Text>
              </View>
              <Text className="text-sm text-gray-700 leading-5">
                {candidate.summary}
              </Text>
            </View>

            {/* Strengths */}
            <View className="mb-4">
              <Text className="text-sm font-bold text-gray-700 mb-2">Key Strengths:</Text>
              {candidate.strengths.slice(0, 3).map((strength, idx) => (
                <View key={idx} className="flex-row items-start mb-2">
                  <View className="w-5 h-5 bg-green-500 rounded-full items-center justify-center mr-2 mt-0.5">
                    <Ionicons name="checkmark" size={14} color="white" />
                  </View>
                  <Text className="flex-1 text-sm text-gray-700 leading-5">
                    {strength}
                  </Text>
                </View>
              ))}
            </View>

            {/* View Profile Button */}
            <View className="border-t border-gray-200 pt-4 mt-2">
              <View className="bg-primary rounded-2xl py-3.5 flex-row items-center justify-center">
                <Text className="text-white font-bold text-base mr-2">
                  View Full Profile
                </Text>
                <Ionicons name="arrow-forward-circle" size={20} color="white" />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Bottom Padding */}
        <View className="h-24" />
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="px-6 py-4 bg-white border-t border-gray-100">
        <TouchableOpacity
          onPress={() => console.log('Export shortlist')}
          className="bg-secondary rounded-2xl py-4 flex-row items-center justify-center"
          style={{
            shadowColor: BrandColors.secondary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
          }}
        >
          <Ionicons name="download-outline" size={22} color="white" />
          <Text className="ml-2 text-base font-bold text-white">
            Export Shortlist ({TOP_CANDIDATES.length})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
