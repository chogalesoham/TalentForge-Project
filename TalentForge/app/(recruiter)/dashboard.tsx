import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Card, Tag, Button, Avatar, StatCard, Chip } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { jobAPI } from '@/services/jobs';
import { applicationAPI } from '@/services/applications';

const { width } = Dimensions.get('window');

export default function RecruiterDashboardScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [jobs, setJobs] = useState<any[]>([]);
  const [recentApplicants, setRecentApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(true);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplicants: 0,
    pendingReviews: 0,
    shortlisted: 0,
  });

  useEffect(() => {
    loadRecruiterJobs();
    loadRecentApplicants();
  }, []);

  const loadRecentApplicants = async () => {
    try {
      setLoadingApplicants(true);
      const response = await applicationAPI.getRecentApplications(5);
      if (response.success && response.applications) {
        // Map applications to match UI format
        const formattedApplicants = response.applications.map((app: any) => ({
          id: app._id,
          name: app.applicant_info?.name || 'Unknown',
          jobTitle: app.job_description?.title || 'Position',
          matchScore: Math.floor(Math.random() * 20) + 80, // Placeholder for AI match score
          status: app.status === 'shortlisted' ? 'Shortlisted' : app.status === 'reviewing' ? 'AI Reviewed' : 'Pending',
          appliedDate: getTimeAgo(new Date(app.appliedAt)),
        }));
        setRecentApplicants(formattedApplicants);
      }
    } catch (error) {
      console.error('Error loading recent applicants:', error);
    } finally {
      setLoadingApplicants(false);
    }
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

  const loadRecruiterJobs = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getRecruiterJobs(user?.id || '');
      setJobs(response.jobs || []);
      
      // Calculate stats from jobs
      const totalJobs = response.jobs?.length || 0;
      const totalApplicants = response.jobs?.reduce((sum: number, job: any) => {
        const applicantCount = Array.isArray(job.applicants) ? job.applicants.length : 0;
        return sum + applicantCount;
      }, 0) || 0;
      
      setStats({
        totalJobs,
        totalApplicants,
        pendingReviews: 0, // Will be calculated from applications API
        shortlisted: 0, // Will be calculated from applications API
      });
    } catch (error) {
      console.error('Error loading recruiter jobs:', error);
      Alert.alert('Error', 'Failed to load your jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/role-selection');
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'shortlisted':
        return 'success';
      case 'ai reviewed':
        return 'warning';
      case 'pending':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  return (
    <View className="flex-1 bg-surface">
      {/* Gradient Header */}
      <LinearGradient
        colors={[BrandColors.gradientStart, BrandColors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-6 pt-12 pb-6"
      >
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold mb-1">
              Welcome back!
            </Text>
         
          </View>
          <View className="flex-row gap-3">
            <TouchableOpacity 
              onPress={() => router.push('/(recruiter)/profile')}
              className="w-11 h-11 bg-white/20 rounded-full items-center justify-center backdrop-blur"
            >
              <Ionicons name="person-outline" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

      </LinearGradient>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6">
          {loading ? (
            <View className="items-center justify-center py-20">
              <ActivityIndicator size="large" color={BrandColors.primary} />
              <Text className="text-textSecondary mt-4">Loading dashboard...</Text>
            </View>
          ) : (
            <>
              {/* Detailed Stats Grid */}
              <View className="mb-6">
                <View className="flex-row flex-wrap gap-3">
                  <View className="flex-1 min-w-[45%]">
                    <StatCard
                      title="Total Jobs"
                      value={stats.totalJobs}
                      icon="briefcase"
                      color="primary"
                      trend={{ value: `${jobs.filter((j: any) => j.status === 'active').length} active`, isPositive: true }}
                    />
                  </View>
                  <View className="flex-1 min-w-[45%]">
                    <StatCard
                      title="Applicants"
                      value={stats.totalApplicants}
                      icon="people"
                      color="secondary"
                      trend={{ value: 'Total across jobs', isPositive: true }}
                    />
                  </View>
                  <View className="flex-1 min-w-[45%]">
                    <StatCard
                      title="Pending Review"
                      value={stats.pendingReviews}
                      icon="time"
                      color="warning"
                    />
                  </View>
                  <View className="flex-1 min-w-[45%]">
                    <StatCard
                      title="AI Shortlisted"
                      value={stats.shortlisted}
                      icon="sparkles"
                      color="success"
                      trend={{ value: 'Coming soon', isPositive: true }}
                    />
                  </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-4">
              Quick Actions
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => router.push('/(recruiter)/post-job')}
                className="flex-1"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={[BrandColors.primary, BrandColors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="rounded-card p-5 items-center"
                  style={{
                    shadowColor: BrandColors.primary,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 5,
                  }}
                >
                  <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mb-2">
                    <Ionicons name="add-circle" size={26} color="#FFFFFF" />
                  </View>
                  <Text className="text-white font-bold text-sm">Post New Job</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1"
                activeOpacity={0.9}
              >
                <View
                  className="bg-white rounded-card p-5 items-center border-2 border-primary/20"
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.05,
                    shadowRadius: 4,
                    elevation: 2,
                  }}
                >
                  <View className="w-12 h-12 bg-secondary/10 rounded-full items-center justify-center mb-2">
                    <Ionicons name="bar-chart" size={26} color={BrandColors.secondary} />
                  </View>
                  <Text className="text-textPrimary font-bold text-sm">Analytics</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Recent Applicants */}
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-4">
              <View>
                <Text className="text-textPrimary text-lg font-bold mb-1">
                  Recent Applicants
                </Text>
                <Text className="text-textSecondary text-sm">
                  Top candidates this week
                </Text>
              </View>
              <TouchableOpacity className="flex-row items-center">
                <Text className="text-primary font-semibold text-sm mr-1">View All</Text>
                <Ionicons name="arrow-forward" size={16} color={BrandColors.primary} />
              </TouchableOpacity>
            </View>

            {loadingApplicants ? (
              <View className="items-center py-8">
                <ActivityIndicator size="small" color={BrandColors.primary} />
                <Text className="text-textSecondary text-sm mt-2">Loading applicants...</Text>
              </View>
            ) : recentApplicants.length === 0 ? (
              <View className="items-center py-8">
                <Text className="text-textSecondary">No recent applicants</Text>
              </View>
            ) : (
              recentApplicants.map((applicant: any) => (
              <TouchableOpacity
                key={applicant.id}
                onPress={() => router.push(`/(recruiter)/evaluation/${applicant.id}`)}
                activeOpacity={0.7}
              >
                <View
                  className="bg-white rounded-card p-4 mb-3"
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                    elevation: 2,
                  }}
                >
                  <View className="flex-row items-center mb-3">
                    <View className="relative mr-3">
                      <Avatar name={applicant.name} size="lg" />
                      {applicant.matchScore >= 90 && (
                        <View className="absolute -top-1 -right-1 w-6 h-6 bg-warning rounded-full items-center justify-center border-2 border-white">
                          <Ionicons name="star" size={12} color="#FFFFFF" />
                        </View>
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-textPrimary font-bold text-base mb-1">
                        {applicant.name}
                      </Text>
                      <Text className="text-textSecondary text-sm mb-2">
                        {applicant.jobTitle}
                      </Text>
                      <View className="flex-row items-center">
                        <Ionicons name="time-outline" size={12} color={BrandColors.textMuted} />
                        <Text className="text-textMuted text-xs ml-1">
                          {applicant.appliedDate}
                        </Text>
                      </View>
                    </View>
                    <View className="items-end">
                      <View 
                        className="px-3 py-1.5 rounded-full mb-2"
                        style={{ 
                          backgroundColor: applicant.matchScore >= 90 ? BrandColors.success + '15' : BrandColors.primary + '15' 
                        }}
                      >
                        <Text 
                          className="font-bold text-sm"
                          style={{ 
                            color: applicant.matchScore >= 90 ? BrandColors.success : BrandColors.primary 
                          }}
                        >
                          {applicant.matchScore}%
                        </Text>
                      </View>
                      <Chip
                        label={applicant.status}
                        variant={getStatusColor(applicant.status) as any}
                      />
                    </View>
                  </View>
                  <View className="flex-row items-center justify-end">
                    <Text className="text-primary text-sm font-semibold mr-1">View Profile</Text>
                    <Ionicons name="arrow-forward" size={14} color={BrandColors.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            ))
            )}
          </View>

          {/* Active Jobs */}
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-5">
              <View className="flex-1">
                <Text className="text-textPrimary text-2xl font-bold mb-1.5">
                  Active Job Postings
                </Text>
                <Text className="text-textSecondary text-sm font-medium">
                  {jobs.filter((j: any) => j.status === 'active').length} jobs currently hiring
                </Text>
              </View>
              <TouchableOpacity 
                className="flex-row items-center bg-primary/10 px-4 py-2.5 rounded-xl" 
                onPress={loadRecruiterJobs}
                activeOpacity={0.7}
              >
                <Ionicons name="refresh" size={18} color={BrandColors.primary} />
                <Text className="text-primary font-bold text-sm ml-2">Refresh</Text>
              </TouchableOpacity>
            </View>

            {jobs.length === 0 ? (
              <View 
                className="items-center justify-center py-16 bg-white rounded-2xl border-2 border-dashed border-borderLight"
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.05,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                <View className="bg-primary/10 p-5 rounded-full mb-4">
                  <Ionicons name="briefcase-outline" size={48} color={BrandColors.primary} />
                </View>
                <Text className="text-textPrimary text-lg font-bold mb-2">No jobs posted yet</Text>
                <Text className="text-textSecondary text-sm mb-6 text-center px-8">
                  Start hiring by posting your first job opening
                </Text>
                <TouchableOpacity 
                  onPress={() => router.push('/(recruiter)/post-job')} 
                  className="bg-primary px-8 py-3.5 rounded-xl"
                  activeOpacity={0.8}
                >
                  <Text className="text-white font-bold text-base">Post Your First Job</Text>
                </TouchableOpacity>
              </View>
            ) : (
              jobs.map((job: any) => (
                <TouchableOpacity
                  key={job.id || job._id}
                  onPress={() => router.push(`/(recruiter)/applicants/${job.id || job._id}`)}
                  activeOpacity={0.7}
                >
                  <View
                    className="bg-white rounded-2xl p-6 mb-4 border border-borderLight"
                    style={{
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.1,
                      shadowRadius: 12,
                      elevation: 4,
                    }}
                  >
                    <View className="flex-row items-start justify-between mb-4">
                      <View className="flex-1 pr-4">
                        <Text className="text-textPrimary font-bold text-lg mb-2.5" numberOfLines={2}>
                          {job.title}
                        </Text>
                        <View className="flex-row items-center">
                          <View className="bg-surface px-3 py-1.5 rounded-lg flex-row items-center">
                            <Ionicons name="calendar-outline" size={14} color={BrandColors.textMuted} />
                            <Text className="text-textSecondary text-xs font-medium ml-1.5">
                              Posted {job.postedDate || 'recently'}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className={`px-4 py-2 rounded-xl ${job.status === 'active' ? 'bg-success/15' : 'bg-surface'}`}>
                        <View className="flex-row items-center">
                          <View className={`w-2.5 h-2.5 rounded-full mr-2 ${job.status === 'active' ? 'bg-success' : 'bg-textMuted'}`} />
                          <Text className={`text-xs font-bold uppercase tracking-wider ${job.status === 'active' ? 'text-success' : 'text-textMuted'}`}>
                            {job.status || 'Active'}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Job ID Display */}
                    <View className="bg-surface/50 px-3 py-2 rounded-lg mb-4 flex-row items-center">
                      <Ionicons name="key-outline" size={14} color={BrandColors.textMuted} />
                      <Text className="text-textSecondary text-xs font-mono ml-2" selectable>
                        {job.id || job._id}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between pt-4 border-t-2 border-borderLight">
                      <View className="flex-row gap-8">
                        <View className="items-center">
                          <View className="bg-primary/10 px-4 py-2 rounded-xl mb-2 flex-row items-center">
                            <Ionicons name="people" size={18} color={BrandColors.primary} />
                            <Text className="text-textPrimary font-bold text-lg ml-2">
                              {job.applicants || 0}
                            </Text>
                          </View>
                          <Text className="text-textSecondary text-xs font-semibold">
                            Applicants
                          </Text>
                        </View>
                        <View className="items-center">
                          <View className="bg-success/10 px-4 py-2 rounded-xl mb-2 flex-row items-center">
                            <Ionicons name="checkmark-circle" size={18} color={BrandColors.success} />
                            <Text className="text-success font-bold text-lg ml-2">
                              {job.shortlisted || 0}
                            </Text>
                          </View>
                          <Text className="text-textSecondary text-xs font-semibold">
                            Shortlisted
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        onPress={() => router.push(`/(recruiter)/applicants/${job.id || job._id}`)}
                        className="flex-row items-center px-6 py-3.5 bg-primary rounded-xl"
                        activeOpacity={0.8}
                      >
                        <Text className="text-white text-sm font-bold mr-2">View Details</Text>
                        <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
          </>
          )}

          {/* Bottom Spacing */}
          <View className="h-8" />
        </View>
      </ScrollView>
    </View>
  );
}
