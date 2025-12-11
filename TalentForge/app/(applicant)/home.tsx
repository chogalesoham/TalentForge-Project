import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Card, Tag, Button, JobCard } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { jobAPI } from '@/services/jobs';

export default function ApplicantHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadJobs();
  }, [selectedFilter]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      
      // Fetch all jobs
      const filters: any = {};
      if (selectedFilter !== 'all') {
        if (selectedFilter === 'remote') filters.location = 'Remote';
        if (selectedFilter === 'fulltime') filters.type = 'Full-time';
        if (selectedFilter === 'contract') filters.type = 'Contract';
      }
      
      const allJobsResponse = await jobAPI.getAllJobs(filters);
      setAllJobs(allJobsResponse.jobs || []);

      // Fetch recommended jobs if user has skills
      if (user?.id && user?.skills && user.skills.length > 0) {
        try {
          const recommendedResponse = await jobAPI.getRecommendedJobs(user.id, 10);
          setRecommendedJobs(recommendedResponse.jobs || []);
        } catch (error) {
          console.log('No recommended jobs available');
          setRecommendedJobs([]);
        }
      }
    } catch (error: any) {
      console.error('Error loading jobs:', error);
      Alert.alert('Error', 'Failed to load jobs. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadJobs();
      return;
    }

    try {
      setLoading(true);
      const response = await jobAPI.getAllJobs({ search: searchQuery });
      setAllJobs(response.jobs || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to search jobs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-surface">
      {/* Header with Gradient */}
      <LinearGradient
        colors={[BrandColors.gradientStart, BrandColors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-6 pt-12 pb-6"
      >
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-white/80 text-sm font-medium mb-1">
              Welcome back! 👋
            </Text>
            <Text className="text-white text-2xl font-bold">
              {user?.name || 'Find Your Dream Job'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(applicant)/profile')}>
            <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center backdrop-blur">
              <Ionicons name="person" size={24} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View 
          className="flex-row items-center bg-white rounded-2xl px-4 py-4 mb-4"
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 }}
        >
          <Ionicons name="search" size={22} color={BrandColors.primary} />
          <TextInput
            placeholder="Search jobs, companies..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            className="flex-1 ml-3 text-textPrimary text-base"
            placeholderTextColor={BrandColors.textSecondary}
          />
          <TouchableOpacity className="ml-2" onPress={handleSearch}>
            <Ionicons name="search" size={22} color={BrandColors.primary} />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedFilter('all')}
            className="mr-3"
          >
            {selectedFilter === 'all' ? (
              <View className="bg-white px-5 py-2.5 rounded-full">
                <Text className="text-primary font-semibold">All Jobs</Text>
              </View>
            ) : (
              <View className="bg-white/20 backdrop-blur px-5 py-2.5 rounded-full">
                <Text className="text-white font-medium">All Jobs</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedFilter('remote')}
            className="mr-3"
          >
            {selectedFilter === 'remote' ? (
              <View className="bg-white px-5 py-2.5 rounded-full">
                <Text className="text-primary font-semibold">Remote</Text>
              </View>
            ) : (
              <View className="bg-white/20 backdrop-blur px-5 py-2.5 rounded-full">
                <Text className="text-white font-medium">Remote</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedFilter('fulltime')}
            className="mr-3"
          >
            {selectedFilter === 'fulltime' ? (
              <View className="bg-white px-5 py-2.5 rounded-full">
                <Text className="text-primary font-semibold">Full-time</Text>
              </View>
            ) : (
              <View className="bg-white/20 backdrop-blur px-5 py-2.5 rounded-full">
                <Text className="text-white font-medium">Full-time</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedFilter('contract')}
          >
            {selectedFilter === 'contract' ? (
              <View className="bg-white px-5 py-2.5 rounded-full">
                <Text className="text-primary font-semibold">Contract</Text>
              </View>
            ) : (
              <View className="bg-white/20 backdrop-blur px-5 py-2.5 rounded-full">
                <Text className="text-white font-medium">Contract</Text>
              </View>
            )}
          </TouchableOpacity>
        </ScrollView>
      </LinearGradient>

      {/* Job List */}
      <ScrollView className="flex-1 px-6 py-5" showsVerticalScrollIndicator={false}>
        {loading ? (
          <View className="flex-1 items-center justify-center py-20">
            <ActivityIndicator size="large" color={BrandColors.primary} />
            <Text className="text-textSecondary mt-4">Loading jobs...</Text>
          </View>
        ) : (
          <>
            {/* Recommended Section */}
            {recommendedJobs.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center justify-between mb-4">
                  <View>
                    <Text className="text-textPrimary text-xl font-bold mb-1">
                      Recommended for You
                    </Text>
                    <Text className="text-textSecondary text-sm">
                      Based on your skills and interests
                    </Text>
                  </View>
                  <TouchableOpacity>
                    <Ionicons name="chevron-forward" size={20} color={BrandColors.primary} />
                  </TouchableOpacity>
                </View>
                
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {recommendedJobs.map((job) => (
                    <TouchableOpacity
                      key={job.id}
                      onPress={() => router.push(`/(applicant)/job-details/${job.id}`)}
                      activeOpacity={0.9}
                      style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 }}
                    >
                      <LinearGradient
                        colors={['#FFFFFF', '#F8F9FF']}
                        className="mr-4 w-72 rounded-large p-5 border border-primary/10"
                      >
                        <View className="flex-row justify-between items-start mb-4">
                          <View className="flex-1">
                            <Text className="text-textPrimary font-bold text-lg mb-1">
                              {job.title}
                            </Text>
                            <Text className="text-textSecondary text-sm font-medium">
                              {job.company}
                            </Text>
                            {job.matchScore && (
                              <View className="bg-success/10 px-2 py-1 rounded-full mt-2 self-start">
                                <Text className="text-success text-xs font-bold">
                                  {job.matchScore}% Match
                                </Text>
                              </View>
                            )}
                          </View>
                          <TouchableOpacity>
                            <View className="w-10 h-10 bg-primary/10 rounded-full items-center justify-center">
                              <Ionicons name="bookmark-outline" size={20} color={BrandColors.primary} />
                            </View>
                          </TouchableOpacity>
                        </View>
                        
                        <View className="flex-row flex-wrap gap-2 mb-4">
                          {(job.skills && Array.isArray(job.skills) && job.skills.length > 0) ? (
                            job.skills.slice(0, 3).map((skill: string, index: number) => (
                              <Tag key={index} label={skill} variant="primary" />
                            ))
                          ) : (
                            <Text className="text-textSecondary text-xs">No skills listed</Text>
                          )}
                        </View>

                        <View className="flex-row items-center gap-4 mb-4">
                          <View className="flex-row items-center gap-1">
                            <Ionicons name="location" size={16} color={BrandColors.secondary} />
                            <Text className="text-textSecondary text-sm font-medium">{job.location || 'Remote'}</Text>
                          </View>
                          <View className="flex-row items-center gap-1">
                            <Ionicons name="cash" size={16} color={BrandColors.secondary} />
                            <Text className="text-textSecondary text-sm font-medium">{job.salary || 'Negotiable'}</Text>
                          </View>
                        </View>

                        <Button
                          title="View Details"
                          onPress={() => router.push(`/(applicant)/job-details/${job.id}`)}
                          variant="gradient"
                          size="sm"
                          fullWidth
                        />
                      </LinearGradient>
                    </TouchableOpacity>
                  ))}

                  <TouchableOpacity
                    onPress={loadJobs}
                    className="mr-4 w-72 bg-white rounded-large border-2 border-dashed border-primary/30 items-center justify-center py-12"
                    style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 }}
                  >
                    <Ionicons name="refresh" size={48} color={BrandColors.primary} />
                    <Text className="text-primary font-semibold mt-3">Refresh</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            )}

            {/* All Jobs Section */}
            <View className="mb-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-textPrimary text-xl font-bold">
                  All Jobs ({allJobs.length})
                </Text>
                <TouchableOpacity className="flex-row items-center gap-1" onPress={loadJobs}>
                  <Text className="text-primary font-semibold text-sm">Refresh</Text>
                  <Ionicons name="refresh" size={16} color={BrandColors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {allJobs.length === 0 ? (
              <View className="items-center justify-center py-20">
                <Ionicons name="briefcase-outline" size={64} color={BrandColors.textMuted} />
                <Text className="text-textMuted text-lg mt-4">No jobs found</Text>
                <Text className="text-textSecondary text-sm mt-2">Try adjusting your filters</Text>
              </View>
            ) : (
              allJobs.map((job) => (
                <TouchableOpacity
                  key={job.id}
                  onPress={() => router.push(`/(applicant)/job-details/${job.id}`)}
                  activeOpacity={0.9}
                  className="mb-4"
                  style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 10 }}
                >
                  <View className="bg-white rounded-large p-5">
                    <View className="flex-row justify-between items-start mb-3">
                      <View className="flex-1">
                        <Text className="text-textPrimary font-bold text-base mb-1">
                          {job.title}
                        </Text>
                        <Text className="text-textSecondary text-sm font-medium mb-3">
                          {job.company}
                        </Text>
                        <View className="flex-row items-center gap-2">
                          <View className="bg-secondary/10 px-3 py-1 rounded-full">
                            <Text className="text-secondary text-xs font-semibold">{job.type || 'Full-time'}</Text>
                          </View>
                          <View className="flex-row items-center gap-1">
                            <Ionicons name="location" size={14} color={BrandColors.textSecondary} />
                            <Text className="text-textSecondary text-xs font-medium">{job.location || 'Remote'}</Text>
                          </View>
                        </View>
                      </View>
                      <TouchableOpacity>
                        <View className="w-10 h-10 bg-surface rounded-full items-center justify-center">
                          <Ionicons name="bookmark-outline" size={20} color={BrandColors.primary} />
                        </View>
                      </TouchableOpacity>
                    </View>

                    <View className="flex-row flex-wrap gap-2 mb-4">
                      {(job.skills && Array.isArray(job.skills) && job.skills.length > 0) ? (
                        job.skills.slice(0, 5).map((skill: string, index: number) => (
                          <Tag key={index} label={skill} variant="primary" />
                        ))
                      ) : (
                        <Text className="text-textSecondary text-xs">No specific skills required</Text>
                      )}
                    </View>

                    <View className="flex-row justify-between items-center pt-3 border-t border-gray-100">
                      <View>
                        <View className="flex-row items-center gap-1 mb-1">
                          <Ionicons name="cash" size={14} color={BrandColors.primary} />
                          <Text className="text-textPrimary text-sm font-semibold">{job.salary || 'Negotiable'}</Text>
                        </View>
                        <Text className="text-textMuted text-sm mt-1">
                          {job.postedDate || 'Recently'} • {job.applicants?.length || 0} applicants
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => router.push(`/(applicant)/apply/${job.id}`)}>
                        <LinearGradient
                          colors={[BrandColors.primary, BrandColors.secondary]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          className="px-5 py-2.5 rounded-full"
                          style={{ shadowColor: BrandColors.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 }}
                        >
                          <Text className="text-white font-semibold text-sm">Apply Now</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
