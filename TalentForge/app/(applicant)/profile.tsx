import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Tag, Avatar, Button, StatusBadge, Chip } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { applicationAPI } from '@/services/applications';

export default function ApplicantProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadApplications();
  }, [user]);

  const loadApplications = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      const response = await applicationAPI.getUserApplications(user.id);
      setApplications(response.applications || []);
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadApplications();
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

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white border-b border-border px-6 pt-12 pb-4">
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text className="text-textPrimary text-xl font-bold">
            My Profile
          </Text>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color={BrandColors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView 
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[BrandColors.primary]} />
        }
      >
        {/* Profile Header */}
        <View className="bg-white px-6 py-6 border-b border-border">
          <View className="items-center mb-4">
            <Avatar
              name={user?.name || 'User'}
              imageUri={undefined}
              size="xl"
              className="mb-3"
            />
            <Text className="text-textPrimary text-2xl font-bold mb-1">
              {user?.name || 'N/A'}
            </Text>
            <Text className="text-textSecondary text-base mb-3">
              {user?.email || 'N/A'}
            </Text>
            <Button
              title="Edit Profile"
              variant="outline"
              size="sm"
              onPress={() => {}}
              icon={<Ionicons name="create-outline" size={16} color={BrandColors.primary} />}
            />
          </View>

          {/* Quick Stats */}
          <View className="flex-row justify-around mt-4 pt-4 border-t border-border">
            <View className="items-center">
              <Text className="text-textPrimary font-bold text-xl mb-1">
                {applications.length}
              </Text>
              <Text className="text-textSecondary text-xs">Applications</Text>
            </View>
            <View className="w-px bg-border" />
            <View className="items-center">
              <Text className="text-textPrimary font-bold text-xl mb-1">
                {applications.filter(app => app.status === 'shortlisted').length}
              </Text>
              <Text className="text-textSecondary text-xs">Shortlisted</Text>
            </View>
            <View className="w-px bg-border" />
            <View className="items-center">
              <Text className="text-textPrimary font-bold text-xl mb-1">
                {user?.skills?.length || 0}
              </Text>
              <Text className="text-textSecondary text-xs">Skills</Text>
            </View>
          </View>
        </View>

        <View className="px-6 py-6">
          {/* My Applications */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-textPrimary text-lg font-bold">
                My Applications
              </Text>
              <TouchableOpacity onPress={onRefresh}>
                <Ionicons name="refresh" size={20} color={BrandColors.primary} />
              </TouchableOpacity>
            </View>
            
            {loading ? (
              <View className="py-8 items-center">
                <ActivityIndicator size="large" color={BrandColors.primary} />
                <Text className="text-textSecondary mt-2">Loading applications...</Text>
              </View>
            ) : applications.length === 0 ? (
              <Card className="items-center py-8">
                <Ionicons name="briefcase-outline" size={48} color={BrandColors.textMuted} />
                <Text className="text-textMuted text-base mt-3">No applications yet</Text>
                <Text className="text-textSecondary text-sm mt-1">Start applying to jobs!</Text>
              </Card>
            ) : (
              <View>
                {applications.map((application) => (
                  <TouchableOpacity
                    key={application.id}
                    onPress={() => {
                      router.push({
                        pathname: '/(applicant)/application-details/[id]',
                        params: { id: application.id }
                      });
                    }}
                    activeOpacity={0.7}
                    className="mb-3"
                  >
                    <Card>
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <Text className="text-textPrimary font-bold text-base mb-1">
                            {application.job.title}
                          </Text>
                          <Text className="text-textSecondary text-sm mb-2">
                            {application.job.company}
                          </Text>
                        </View>
                        <View 
                          className="px-3 py-1 rounded-full" 
                          style={{ backgroundColor: `${getStatusColor(application.status)}20` }}
                        >
                          <Text 
                            className="text-xs font-semibold"
                            style={{ color: getStatusColor(application.status) }}
                          >
                            {getStatusLabel(application.status)}
                          </Text>
                        </View>
                      </View>
                      
                      <View className="flex-row items-center gap-4 mb-2">
                        <View className="flex-row items-center gap-1">
                          <Ionicons name="location-outline" size={14} color={BrandColors.textSecondary} />
                          <Text className="text-textSecondary text-xs">{application.job.location}</Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Ionicons name="calendar-outline" size={14} color={BrandColors.textSecondary} />
                          <Text className="text-textSecondary text-xs">{application.appliedDate}</Text>
                        </View>
                      </View>
                      
                      <View className="flex-row items-center justify-between pt-2 border-t border-border">
                        <View className="flex-row items-center gap-1">
                          <Ionicons name="cash-outline" size={14} color={BrandColors.primary} />
                          <Text className="text-textPrimary text-sm font-medium">
                            {application.job.salary || 'Negotiable'}
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Text className="text-primary text-sm font-semibold">View Details</Text>
                          <Ionicons name="chevron-forward" size={16} color={BrandColors.primary} />
                        </View>
                      </View>
                    </Card>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          {/* Contact Info */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Contact Information
            </Text>
            <Card>
              <View className="gap-3">
                <View className="flex-row items-center gap-3">
                  <Ionicons name="mail" size={20} color={BrandColors.textSecondary} />
                  <Text className="text-textSecondary text-base">{user?.email || 'N/A'}</Text>
                </View>
                <View className="flex-row items-center gap-3">
                  <Ionicons name="call" size={20} color={BrandColors.textSecondary} />
                  <Text className="text-textSecondary text-base">{user?.phone || 'N/A'}</Text>
                </View>
              </View>
            </Card>
          </View>

          {/* Skills */}
          {user?.skills && user.skills.length > 0 && (
            <View className="mb-6">
              <Text className="text-textPrimary text-lg font-bold mb-3">
                Skills
              </Text>
              <Card>
                <View className="flex-row flex-wrap gap-2">
                  {user.skills.map((skill, index) => (
                    <Tag key={index} label={skill} variant="primary" />
                  ))}
                </View>
              </Card>
            </View>
          )}

          {/* Logout Button */}
          <View className="mb-6">
            <Button
              title="Logout"
              variant="outline"
              fullWidth
              onPress={handleLogout}
              icon={<Ionicons name="log-out-outline" size={18} color={BrandColors.error} />}
              className="border-error"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
