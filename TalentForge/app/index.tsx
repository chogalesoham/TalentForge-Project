import React, { useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

export default function SplashScreen() {
  const router = useRouter();
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    // Fade and scale animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after delay
    const timer = setTimeout(() => {
      router.replace('/role-selection');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={[BrandColors.gradientStart, BrandColors.gradientMiddle, BrandColors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="flex-1 items-center justify-center"
    >
      <Animated.View 
        style={{ 
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
        className="items-center"
      >
        {/* Logo with glow effect */}
        <View className="relative mb-8">
          <View className="absolute inset-0 bg-white/20 rounded-3xl blur-2xl" style={{ width: 140, height: 140 }} />
          <View className="w-32 h-32 bg-white/10 rounded-3xl items-center justify-center backdrop-blur border-2 border-white/30">
            <Ionicons name="flash" size={64} color="#FFFFFF" />
          </View>
        </View>
        
        {/* App Name */}
        <Text className="text-white text-5xl font-bold mb-3 tracking-tight">
          TalentForge
        </Text>
        
        {/* Tagline */}
        <View className="bg-white/10 px-6 py-3 rounded-full border border-white/20 backdrop-blur mb-2">
          <Text className="text-white/95 text-base font-semibold text-center">
            AI-Powered Hiring & Job Matching
          </Text>
        </View>
        
        <Text className="text-white/80 text-sm text-center px-8 mt-4">
          From Application to AI-Shortlist
        </Text>
        <Text className="text-white/80 text-sm text-center px-8">
          Effortless. Fair. Instant.
        </Text>
        
        {/* Loading Indicator */}
        <View className="mt-12">
          <Animated.View 
            style={{
              opacity: fadeAnim,
            }}
          >
            <View className="flex-row gap-2">
              <View className="w-2 h-2 bg-white/60 rounded-full" />
              <View className="w-2 h-2 bg-white/80 rounded-full" />
              <View className="w-2 h-2 bg-white rounded-full" />
            </View>
          </Animated.View>
        </View>
      </Animated.View>
    </LinearGradient>
  );
}
