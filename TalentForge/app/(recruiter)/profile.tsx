import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button, Avatar } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function RecruiterProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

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
      <ScrollView className="flex-1">
        {/* Profile Header */}
        <View className="bg-white px-6 py-6 border-b border-border">
          <View className="items-center mb-4">
            <Avatar
              name={user?.name || 'Recruiter'}
              imageUri={undefined}
              size="xl"
              className="mb-3"
            />
            <Text className="text-textPrimary text-2xl font-bold mb-1">
              {user?.name || 'N/A'}
            </Text>
            <Text className="text-textSecondary text-base mb-1">
              {user?.email || 'N/A'}
            </Text>
            {user?.companyName && (
              <View className="flex-row items-center gap-2 mt-2 px-4 py-2 bg-primary/10 rounded-full">
                <Ionicons name="business" size={16} color={BrandColors.primary} />
                <Text className="text-primary font-semibold text-sm">
                  {user.companyName}
                </Text>
              </View>
            )}
          </View>

          {/* Quick Stats */}
          <View className="flex-row justify-around mt-4 pt-4 border-t border-border">
            <View className="items-center">
              <Text className="text-textPrimary font-bold text-xl mb-1">
                0
              </Text>
              <Text className="text-textSecondary text-xs">Jobs Posted</Text>
            </View>
            <View className="w-px bg-border" />
            <View className="items-center">
              <Text className="text-textPrimary font-bold text-xl mb-1">
                0
              </Text>
              <Text className="text-textSecondary text-xs">Total Applicants</Text>
            </View>
            <View className="w-px bg-border" />
            <View className="items-center">
              <Text className="text-textPrimary font-bold text-xl mb-1">
                0
              </Text>
              <Text className="text-textSecondary text-xs">Hired</Text>
            </View>
          </View>
        </View>

        <View className="px-6 py-6">
          {/* Account Information */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Account Information
            </Text>
            
            <Card className="mb-3">
              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-12 h-12 bg-primary/10 rounded-full items-center justify-center">
                  <Ionicons name="person" size={24} color={BrandColors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-textSecondary text-xs mb-1">Full Name</Text>
                  <Text className="text-textPrimary font-semibold text-base">
                    {user?.name || 'N/A'}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-12 h-12 bg-secondary/10 rounded-full items-center justify-center">
                  <Ionicons name="mail" size={24} color={BrandColors.secondary} />
                </View>
                <View className="flex-1">
                  <Text className="text-textSecondary text-xs mb-1">Email Address</Text>
                  <Text className="text-textPrimary font-semibold text-base">
                    {user?.email || 'N/A'}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-12 h-12 bg-success/10 rounded-full items-center justify-center">
                  <Ionicons name="call" size={24} color={BrandColors.success} />
                </View>
                <View className="flex-1">
                  <Text className="text-textSecondary text-xs mb-1">Phone Number</Text>
                  <Text className="text-textPrimary font-semibold text-base">
                    {user?.phone || 'N/A'}
                  </Text>
                </View>
              </View>

              {user?.companyName && (
                <View className="flex-row items-center gap-3">
                  <View className="w-12 h-12 bg-warning/10 rounded-full items-center justify-center">
                    <Ionicons name="business" size={24} color={BrandColors.warning} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-textSecondary text-xs mb-1">Company Name</Text>
                    <Text className="text-textPrimary font-semibold text-base">
                      {user.companyName}
                    </Text>
                  </View>
                </View>
              )}
            </Card>
          </View>

          {/* Role Badge */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Account Type
            </Text>
            <Card>
              <View className="flex-row items-center gap-3">
                <View className="w-12 h-12 bg-primary/10 rounded-full items-center justify-center">
                  <Ionicons name="briefcase" size={24} color={BrandColors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-textPrimary font-bold text-base mb-1">
                    Recruiter Account
                  </Text>
                  <Text className="text-textSecondary text-sm">
                    You can post jobs and review applicants
                  </Text>
                </View>
              </View>
            </Card>
          </View>

          {/* Action Buttons */}
          <View className="mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Quick Actions
            </Text>
            
            <Button
              title="Edit Profile"
              variant="outline"
              fullWidth
              onPress={() => {}}
              icon={<Ionicons name="create-outline" size={18} color={BrandColors.primary} />}
              className="mb-3"
            />

            <Button
              title="Change Password"
              variant="outline"
              fullWidth
              onPress={() => {}}
              icon={<Ionicons name="lock-closed-outline" size={18} color={BrandColors.textPrimary} />}
              className="mb-3"
            />

            <Button
              title="Settings"
              variant="outline"
              fullWidth
              onPress={() => {}}
              icon={<Ionicons name="settings-outline" size={18} color={BrandColors.textPrimary} />}
            />
          </View>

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

          {/* App Info */}
          <View className="items-center py-4">
            <Text className="text-textMuted text-xs">TalentForge Recruiter</Text>
            <Text className="text-textMuted text-xs mt-1">Version 1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
