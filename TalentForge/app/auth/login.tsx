import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, GradientBackground } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const role = params.role as string || 'applicant';
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password, role);

      // Navigate based on role
      if (role === 'applicant') {
        router.replace('/(applicant)/home');
      } else {
        router.replace('/(recruiter)/dashboard');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert(
        'Login Failed',
        error?.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-surface">
      <View className="absolute top-0 left-0 right-0 h-80 opacity-50">
        <LinearGradient
          colors={[BrandColors.gradientStart + '20', BrandColors.gradientEnd + '10', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="flex-1 px-6 pt-16 pb-8">
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="mb-8"
              style={{ alignSelf: 'flex-start' }}
            >
              <View className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm">
                <Ionicons name="arrow-back" size={20} color={BrandColors.textPrimary} />
              </View>
            </TouchableOpacity>

            {/* Header */}
            <View className="mb-10">
              <View className="mb-4">
                <LinearGradient
                  colors={[BrandColors.gradientStart, BrandColors.gradientEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="w-16 h-16 rounded-3xl items-center justify-center"
                  style={{ shadowColor: BrandColors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 10 }}
                >
                  <Ionicons name={role === 'applicant' ? 'person' : 'briefcase'} size={28} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text className="text-textPrimary text-4xl font-bold mb-3">
                Welcome back!
              </Text>
              <Text className="text-textSecondary text-base">
                Sign in as {role === 'applicant' ? 'an Applicant' : 'a Recruiter'}
              </Text>
            </View>

            {/* Form */}
            <View className="gap-5 mb-6">
              <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                icon={<Ionicons name="mail-outline" size={20} color={BrandColors.textSecondary} />}
                error={errors.email}
              />

              <Input
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                secureTextEntry
                icon={<Ionicons name="lock-closed-outline" size={20} color={BrandColors.textSecondary} />}
                error={errors.password}
              />

              <TouchableOpacity className="self-end">
                <Text className="text-primary font-semibold text-base">
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              fullWidth
              variant="gradient"
              className="mb-6"
            />

            {/* Divider */}
            <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-textSecondary px-4 text-sm">or continue with</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            {/* Social Login */}
            <View className="flex-row gap-4 mb-8">
              <TouchableOpacity 
                className="flex-1 bg-white border border-gray-200 rounded-2xl py-4 flex-row items-center justify-center gap-2"
                style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 }}
              >
                <Ionicons name="logo-google" size={22} color="#EA4335" />
                <Text className="text-textPrimary font-semibold">Google</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className="flex-1 bg-white border border-gray-200 rounded-2xl py-4 flex-row items-center justify-center gap-2"
                style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 }}
              >
                <Ionicons name="logo-github" size={22} color="#181717" />
                <Text className="text-textPrimary font-semibold">GitHub</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View className="flex-row justify-center mt-4">
              <Text className="text-textSecondary text-base">
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => router.push({ pathname: '/auth/signup', params: { role } })}>
                <Text className="text-primary font-bold text-base">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
