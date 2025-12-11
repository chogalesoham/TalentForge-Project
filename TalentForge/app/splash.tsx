import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen() {
  const router = useRouter();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Logo scale animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 10,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Fade in text
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      delay: 300,
      useNativeDriver: true,
    }).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Navigate to role selection
    const timer = setTimeout(() => {
      router.replace('/role-selection');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#FFFFFF', '#F3F4F6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      className="flex-1 items-center justify-center"
    >
      {/* Minimal Logo */}
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
        }}
        className="items-center mb-12"
      >
        <Animated.View
          style={{
            transform: [{ scale: pulseAnim }],
          }}
        >
          <LinearGradient
            colors={[BrandColors.secondary, BrandColors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-32 h-32 rounded-full items-center justify-center"
            style={{
              shadowColor: BrandColors.secondary,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
              elevation: 12,
            }}
          >
            <Ionicons name="rocket" size={64} color="white" />
          </LinearGradient>
        </Animated.View>
      </Animated.View>

      {/* App Name */}
      <Animated.View
        style={{
          opacity: fadeAnim,
        }}
        className="items-center"
      >
        <Text className="text-gray-900 text-5xl font-bold mb-3 tracking-tight">
          TalentForge
        </Text>
        <Text className="text-gray-500 text-lg font-medium tracking-wide">
          AI-Powered Hiring
        </Text>
      </Animated.View>

      {/* Loading Dots */}
      <Animated.View
        style={{
          opacity: fadeAnim,
        }}
        className="absolute bottom-24"
      >
        <View className="flex-row gap-3">
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              className="w-2.5 h-2.5 bg-secondary rounded-full"
            />
          ))}
        </View>
      </Animated.View>
    </LinearGradient>
  );
}
