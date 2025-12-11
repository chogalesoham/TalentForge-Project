import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function RoleSelectionScreen() {
  const router = useRouter();

  const handleRoleSelection = (role: 'applicant' | 'recruiter') => {
    router.push({ pathname: '/auth/login', params: { role } });
  };

  return (
    <LinearGradient
      colors={['#FFFFFF', '#F9FAFB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      className="flex-1 items-center justify-center px-8"
    >
      {/* Header */}
      <View className="items-center mb-16">
        <Text className="text-gray-900 text-4xl font-bold mb-3 tracking-tight">
          Welcome
        </Text>
        <Text className="text-gray-500 text-lg text-center">
          Choose your role to continue
        </Text>
      </View>

      {/* Role Buttons */}
      <View className="w-full max-w-md gap-6">
        {/* Applicant Button */}
        <TouchableOpacity
          onPress={() => handleRoleSelection('applicant')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[BrandColors.primary, BrandColors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-3xl p-8"
            style={{
              shadowColor: BrandColors.primary,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 10,
            }}
          >
            <View className="items-center">
              <View className="w-24 h-24 bg-white/20 rounded-full items-center justify-center mb-4">
                <Ionicons name="person" size={56} color="white" />
              </View>
              <Text className="text-white text-2xl font-bold mb-2">
                I'm an Applicant
              </Text>
              <Text className="text-white/80 text-center text-sm">
                Find jobs & apply instantly
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Recruiter Button */}
        <TouchableOpacity
          onPress={() => handleRoleSelection('recruiter')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[BrandColors.secondary, BrandColors.secondaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-3xl p-8"
            style={{
              shadowColor: BrandColors.secondary,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 10,
            }}
          >
            <View className="items-center">
              <View className="w-24 h-24 bg-white/20 rounded-full items-center justify-center mb-4">
                <Ionicons name="briefcase" size={56} color="white" />
              </View>
              <Text className="text-white text-2xl font-bold mb-2">
                I'm a Recruiter
              </Text>
              <Text className="text-white/80 text-center text-sm">
                Post jobs & hire top talent
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View className="absolute bottom-12 items-center px-8">
        <Text className="text-gray-400 text-xs text-center leading-5">
          By continuing, you agree to our Terms & Privacy Policy
        </Text>
      </View>
    </LinearGradient>
  );
}
