import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function SignupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const role = params.role as string || 'applicant';
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [skills, setSkills] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (phone.trim().length < 10) {
      newErrors.phone = 'Phone number must be at least 10 digits';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (role === 'applicant' && !skills.trim()) {
      newErrors.skills = 'Please add at least one skill';
    }

    if (role === 'recruiter' && !companyName.trim()) {
      newErrors.companyName = 'Company name is required for recruiters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const userData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role: role as 'applicant' | 'recruiter',
        ...(role === 'applicant' && skills.trim() && { skills: skills.trim() }),
        ...(role === 'recruiter' && companyName.trim() && { companyName: companyName.trim() }),
      };

      await signup(userData);

      // Navigate based on role
      if (role === 'applicant') {
        router.replace('/(applicant)/home');
      } else {
        router.replace('/(recruiter)/dashboard');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      Alert.alert(
        'Signup Failed',
        error?.message || 'An error occurred during signup. Please try again.'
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
                  <Ionicons name={role === 'applicant' ? 'person-add' : 'briefcase-outline'} size={28} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text className="text-textPrimary text-4xl font-bold mb-3">
                Create Account
              </Text>
              <Text className="text-textSecondary text-base">
                Sign up as {role === 'applicant' ? 'an Applicant' : 'a Recruiter'}
              </Text>
            </View>

            {/* Form */}
            <View className="gap-5 mb-6">
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                icon={<Ionicons name="person-outline" size={20} color={BrandColors.textSecondary} />}
                error={errors.name}
              />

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
                label="Phone Number"
                placeholder="Enter your phone number"
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  if (errors.phone) setErrors({ ...errors, phone: '' });
                }}
                keyboardType="phone-pad"
                icon={<Ionicons name="call-outline" size={20} color={BrandColors.textSecondary} />}
                error={errors.phone}
              />

              {role === 'applicant' && (
                <Input
                  label="Skills"
                  placeholder="e.g., React, Node.js, Python"
                  value={skills}
                  onChangeText={(text) => {
                    setSkills(text);
                    if (errors.skills) setErrors({ ...errors, skills: '' });
                  }}
                  helperText="Separate skills with commas"
                  icon={<Ionicons name="code-slash-outline" size={20} color={BrandColors.textSecondary} />}
                  error={errors.skills}
                />
              )}

              {role === 'recruiter' && (
                <Input
                  label="Company Name"
                  placeholder="Enter your company name"
                  value={companyName}
                  onChangeText={(text) => {
                    setCompanyName(text);
                    if (errors.companyName) setErrors({ ...errors, companyName: '' });
                  }}
                  icon={<Ionicons name="business-outline" size={20} color={BrandColors.textSecondary} />}
                  error={errors.companyName}
                />
              )}

              <Input
                label="Password"
                placeholder="Create a password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                secureTextEntry
                icon={<Ionicons name="lock-closed-outline" size={20} color={BrandColors.textSecondary} />}
                error={errors.password}
              />

              <Input
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                }}
                secureTextEntry
                icon={<Ionicons name="lock-closed-outline" size={20} color={BrandColors.textSecondary} />}
                error={errors.confirmPassword}
              />
            </View>

            {/* Terms */}
            <Text className="text-textMuted text-sm text-center mb-6 px-4">
              By creating an account, you agree to our{' '}
              <Text className="text-primary font-semibold">Terms</Text> and{' '}
              <Text className="text-primary font-semibold">Privacy Policy</Text>
            </Text>

            {/* Signup Button */}
            <Button
              title="Create Account"
              onPress={handleSignup}
              loading={loading}
              fullWidth
              variant="gradient"
              className="mb-6"
            />

            {/* Divider */}
            <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-textSecondary px-4 text-sm">or sign up with</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            {/* Social Signup */}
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

            {/* Login Link */}
            <View className="flex-row justify-center mt-4">
              <Text className="text-textSecondary text-base">
                Already have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => router.push({ pathname: '/auth/login', params: { role } })}>
                <Text className="text-primary font-bold text-base">
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
