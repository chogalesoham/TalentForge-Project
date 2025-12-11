import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Chip, Avatar, Button } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { applicationAPI } from '@/services/applications';
import { jobAPI } from '@/services/jobs';
import { shortlistAPI } from '@/services/shortlist';

export default function ApplicantsListScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const jobId = params.jobId as string;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'match' | 'recent'>('match');
  const [applicants, setApplicants] = useState<any[]>([]);
  const [shortlistedApplicants, setShortlistedApplicants] = useState<any[]>([]);
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiProcessing, setAiProcessing] = useState(false);

  useEffect(() => {
    loadJobAndApplicants();
    loadShortlistedCandidates();
  }, [jobId]);

  // Reload when returning from AI processing (via refresh param)
  useEffect(() => {
    if (params.refresh) {
      console.log('Refresh triggered, reloading applicants...');
      loadJobAndApplicants();
      loadShortlistedCandidates();
    }
  }, [params.refresh]);

  const loadJobAndApplicants = async () => {
    try {
      setLoading(true);
      
      // Load job details
      const jobResponse = await jobAPI.getJobById(jobId);
      setJob(jobResponse.job);

      // Load applications for this job
      const appResponse = await applicationAPI.getJobApplications(jobId);
      
      console.log('Applications response:', appResponse);
      
      if (appResponse.success && appResponse.applications) {
        // Format applications to match UI
        const formattedApplicants = appResponse.applications.map((app: any) => {
          console.log('Formatting application:', app);
          console.log('Application ID (app.id):', app.id);
          console.log('Application ID (app._id):', app._id);
          
          return {
            id: app.id || app._id, // Backend returns 'id', not '_id'
            name: app.applicant_info?.name || 'Unknown',
            initials: getInitials(app.applicant_info?.name || 'UK'),
            email: app.applicant_info?.email || '',
            experience: `${app.applicant_info?.experience_years || 0} years`,
            matchScore: Math.floor(Math.random() * 20) + 80, // Placeholder for AI match score
            skills: app.applicant_info?.skills_listed?.slice(0, 3) || [],
            status: formatStatus(app.status),
            appliedDate: getTimeAgo(new Date(app.appliedAt)),
            location: 'Remote', // Can be added to model if needed
            rawStatus: app.status,
            appliedAt: new Date(app.appliedAt),
          };
        });
        
        console.log('Formatted applicants:', formattedApplicants);
        setApplicants(formattedApplicants);
      }
    } catch (error) {
      console.error('Error loading applicants:', error);
      Alert.alert('Error', 'Failed to load applicants. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadShortlistedCandidates = async () => {
    try {
      const response = await shortlistAPI.getShortlistedCandidates(jobId);
      if (response.success) {
        setShortlistedApplicants(response.shortlisted || []);
        console.log('Loaded shortlisted candidates:', response.shortlisted?.length || 0);
      }
    } catch (error) {
      console.error('Error loading shortlisted candidates:', error);
      // Silently fail - shortlist might not exist yet
    }
  };

  useEffect(() => {
    loadJobAndApplicants();
    loadShortlistedCandidates();
  }, [jobId]);

  // Reload when returning from AI processing (via refresh param)
  useEffect(() => {
    if (params.refresh) {
      console.log('Refresh triggered, reloading applicants...');
      loadJobAndApplicants();
      loadShortlistedCandidates();
    }
  }, [params.refresh]);

  const handleRunAIShortlisting = async () => {
    if (applicants.length === 0) {
      Alert.alert('No Applicants', 'There are no applicants to evaluate.');
      return;
    }

    Alert.alert(
      'Run AI Shortlisting',
      `This will evaluate all ${applicants.length} applicants using AI. This may take a few minutes. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Run Analysis',
          onPress: () => {
            // Navigate to AI processing screen immediately
            router.push({
              pathname: '/(recruiter)/ai-processing',
              params: { jobId }
            });
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const formatStatus = (status: string) => {
    const statusMap: any = {
      'pending': 'Pending',
      'reviewing': 'AI Reviewed',
      'shortlisted': 'Shortlisted',
      'rejected': 'Rejected',
      'accepted': 'Accepted',
    };
    return statusMap[status] || status;
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  };

  const filteredApplicants = applicants.filter(applicant => {
    const matchesSearch = 
      applicant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      applicant.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = false;
    if (selectedFilter === 'all') {
      matchesFilter = true;
    } else if (selectedFilter === 'shortlisted') {
      // Check if applicant is in shortlisted list
      const isShortlisted = shortlistedApplicants.some(s => s.applicationId === applicant.id);
      matchesFilter = isShortlisted;
    } else if (selectedFilter === 'ai-reviewed') {
      matchesFilter = applicant.status === 'AI Reviewed';
    } else if (selectedFilter === 'pending') {
      matchesFilter = applicant.status === 'Pending';
    }

    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    if (sortBy === 'match') {
      // If shortlisted, use AI score
      const aShortlist = shortlistedApplicants.find(s => s.applicationId === a.id);
      const bShortlist = shortlistedApplicants.find(s => s.applicationId === b.id);
      
      const aScore = aShortlist?.aiScore || a.matchScore;
      const bScore = bShortlist?.aiScore || b.matchScore;
      
      return bScore - aScore;
    }
    // Sort by most recent
    return b.appliedAt.getTime() - a.appliedAt.getTime();
  });

  const shortlistedCount = shortlistedApplicants.length;
  const aiReviewedCount = applicants.filter(a => a.status === 'AI Reviewed').length;
  const pendingCount = applicants.filter(a => a.status === 'Pending').length;

  if (loading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color={BrandColors.primary} />
        <Text className="text-textSecondary mt-4">Loading applicants...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-white px-6 pt-12 pb-4 border-b border-gray-100">
        <View className="flex-row items-center mb-5">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={26} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-textPrimary text-xl font-bold mb-1">
              {job?.title || 'Job Applicants'}
            </Text>
            <Text className="text-textSecondary text-sm">
              {filteredApplicants.length} of {applicants.length} applicants
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-3.5 mb-4">
          <Ionicons name="search" size={22} color={BrandColors.textMuted} />
          <TextInput
            placeholder="Search applicants..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 ml-3 text-textPrimary text-base"
            placeholderTextColor={BrandColors.textMuted}
          />
        </View>

        {/* Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <TouchableOpacity
            onPress={() => setSelectedFilter('all')}
            className={`px-5 py-2.5 rounded-full mr-2 ${
              selectedFilter === 'all' ? 'bg-primary' : 'bg-gray-100'
            }`}
          >
            <Text className={`font-semibold ${selectedFilter === 'all' ? 'text-white' : 'text-textSecondary'}`}>
              All ({applicants.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedFilter('shortlisted')}
            className={`px-5 py-2.5 rounded-full mr-2 ${
              selectedFilter === 'shortlisted' ? 'bg-primary' : 'bg-gray-100'
            }`}
          >
            <Text className={`font-semibold ${selectedFilter === 'shortlisted' ? 'text-white' : 'text-textSecondary'}`}>
              Shortlisted ({shortlistedCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedFilter('ai-reviewed')}
            className={`px-5 py-2.5 rounded-full mr-2 ${
              selectedFilter === 'ai-reviewed' ? 'bg-primary' : 'bg-gray-100'
            }`}
          >
            <Text className={`font-semibold ${selectedFilter === 'ai-reviewed' ? 'text-white' : 'text-textSecondary'}`}>
              AI Reviewed ({aiReviewedCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedFilter('pending')}
            className={`px-5 py-2.5 rounded-full ${
              selectedFilter === 'pending' ? 'bg-primary' : 'bg-gray-100'
            }`}
          >
            <Text className={`font-semibold ${selectedFilter === 'pending' ? 'text-white' : 'text-textSecondary'}`}>
              Pending ({pendingCount})
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Sort Options */}
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => setSortBy('match')}
            className={`flex-1 px-4 py-3 rounded-2xl flex-row items-center justify-center ${
              sortBy === 'match' ? 'bg-purple-50' : 'bg-gray-50'
            }`}
          >
            <Ionicons name="trophy" size={18} color={sortBy === 'match' ? BrandColors.secondary : BrandColors.textMuted} />
            <Text className={`ml-2 font-semibold ${sortBy === 'match' ? 'text-secondary' : 'text-textSecondary'}`}>
              Best Match
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy('recent')}
            className={`flex-1 px-4 py-3 rounded-2xl flex-row items-center justify-center ${
              sortBy === 'recent' ? 'bg-purple-50' : 'bg-gray-50'
            }`}
          >
            <Ionicons name="time" size={18} color={sortBy === 'recent' ? BrandColors.secondary : BrandColors.textMuted} />
            <Text className={`ml-2 font-semibold ${sortBy === 'recent' ? 'text-secondary' : 'text-textSecondary'}`}>
              Most Recent
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Applicants List */}
      <ScrollView className="flex-1 px-6 pt-5 bg-white" showsVerticalScrollIndicator={false}>
        {filteredApplicants.length === 0 ? (
          <View className="items-center justify-center py-16">
            <View className="bg-gray-100 w-24 h-24 rounded-full items-center justify-center mb-4">
              <Ionicons name="people-outline" size={48} color={BrandColors.textMuted} />
            </View>
            <Text className="text-textPrimary text-lg font-semibold">
              No applicants found
            </Text>
            <Text className="text-textMuted text-center mt-2 px-8">
              {searchQuery ? 'Try adjusting your search or filters' : 'Check back later for new applications'}
            </Text>
          </View>
        ) : (
          filteredApplicants.map((applicant) => {
            const shortlistData = shortlistedApplicants.find(s => s.applicationId === applicant.id);
            const displayScore = shortlistData?.aiScore || applicant.matchScore;
            const isAIScored = !!shortlistData;
            
            return (
            <TouchableOpacity
              key={applicant.id}
              onPress={() => {
                console.log('Clicking applicant:', applicant);
                console.log('Navigating to evaluation with ID:', applicant.id);
                router.push(`/(recruiter)/evaluation/${applicant.id}`);
              }}
              activeOpacity={0.7}
            >
              <View className="bg-white rounded-3xl p-5 mb-4 border border-gray-100 shadow-sm">
                {/* AI Badge */}
                {isAIScored && (
                  <View className="absolute top-3 right-3 bg-secondary px-2 py-1 rounded-full flex-row items-center">
                    <Ionicons name="sparkles" size={12} color="white" />
                    <Text className="text-white text-xs font-semibold ml-1">AI Scored</Text>
                  </View>
                )}
                
                {/* Header Row */}
                <View className="flex-row items-start mb-4">
                  {/* Large Avatar with Initials */}
                  <View className="bg-primary/10 w-16 h-16 rounded-2xl items-center justify-center mr-4">
                    <Text className="text-primary text-xl font-bold">
                      {applicant.initials}
                    </Text>
                  </View>

                  {/* Name and Info */}
                  <View className="flex-1">
                    <Text className="text-textPrimary text-lg font-bold mb-1">
                      {applicant.name}
                    </Text>
                    <Text className="text-textSecondary text-sm mb-1">
                      {applicant.experience} experience
                    </Text>
                    <Text className="text-textMuted text-xs">
                      {applicant.location}
                    </Text>
                  </View>

                  {/* Match Score Badge */}
                  <View className={`px-4 py-2 rounded-full ${
                    displayScore >= 80 ? 'bg-green-50' : displayScore >= 60 ? 'bg-yellow-50' : 'bg-gray-50'
                  }`}>
                    <Text className={`font-bold text-base ${
                      displayScore >= 80 ? 'text-green-600' : displayScore >= 60 ? 'text-yellow-600' : 'text-gray-600'
                    }`}>
                      {Math.round(displayScore)}%
                    </Text>
                  </View>
                </View>

                {/* Skills Row */}
                <View className="flex-row flex-wrap gap-2 mb-4">
                  {applicant.skills.map((skill: string, index: number) => (
                    <View key={`${applicant.id}-skill-${index}`} className="bg-purple-50 px-3 py-1.5 rounded-full">
                      <Text className="text-secondary text-xs font-medium">
                        {skill}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Footer Row */}
                <View className="flex-row items-center justify-between">
                  {/* Status Badge */}
                  <View className={`px-3 py-1.5 rounded-full ${
                    applicant.status === 'Shortlisted' 
                      ? 'bg-blue-50' 
                      : applicant.status === 'AI Reviewed'
                      ? 'bg-orange-50'
                      : 'bg-gray-100'
                  }`}>
                    <Text className={`text-xs font-semibold ${
                      applicant.status === 'Shortlisted'
                        ? 'text-blue-600'
                        : applicant.status === 'AI Reviewed'
                        ? 'text-orange-600'
                        : 'text-gray-600'
                    }`}>
                      {applicant.status}
                    </Text>
                  </View>

                  {/* Applied Time */}
                  <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={14} color={BrandColors.textMuted} />
                    <Text className="text-textMuted text-xs ml-1">
                      {applicant.appliedDate}
                    </Text>
                  </View>

                  {/* View Button */}
                  <View className="bg-gray-100 px-4 py-2 rounded-full">
                    <Text className="text-textPrimary text-xs font-semibold">
                      View
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
          })
        )}
        <View className="h-24" />
      </ScrollView>

      {/* Floating AI Shortlist Button */}
      <View className="absolute bottom-6 left-6 right-6">
        <TouchableOpacity
          onPress={handleRunAIShortlisting}
          disabled={aiProcessing || applicants.length === 0}
          activeOpacity={0.9}
          className={`rounded-2xl py-4 px-6 flex-row items-center justify-center ${
            aiProcessing || applicants.length === 0 ? 'bg-gray-400' : 'bg-secondary'
          }`}
          style={{
            shadowColor: BrandColors.secondary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          {aiProcessing ? (
            <>
              <ActivityIndicator size="small" color="white" />
              <Text className="ml-3 text-lg font-bold text-white">
                AI Processing...
              </Text>
            </>
          ) : (
            <>
              <Ionicons name="sparkles" size={24} color="white" />
              <Text className="ml-3 text-lg font-bold text-white">
                Run AI Shortlisting
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
