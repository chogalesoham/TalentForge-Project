import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Animated, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { shortlistAPI } from '@/services/shortlist';

interface AgentStatus {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  color: string;
  duration: number;
  result?: string;
}

export default function AIProcessingScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams();
  
  const [agents, setAgents] = useState<AgentStatus[]>([
    {
      id: '1',
      name: 'Resume Analyzer',
      icon: 'document-text',
      description: 'Extracting skills and experience',
      status: 'pending',
      color: BrandColors.primary,
      duration: 3000,
    },
    {
      id: '2',
      name: 'Cover Letter Agent',
      icon: 'mail',
      description: 'Analyzing motivation and fit',
      status: 'pending',
      color: '#FF6B6B',
      duration: 2500,
    },
    {
      id: '3',
      name: 'GitHub Scout',
      icon: 'logo-github',
      description: 'Evaluating code contributions',
      status: 'pending',
      color: '#181717',
      duration: 3500,
    },
    {
      id: '4',
      name: 'JD Matcher',
      icon: 'git-compare',
      description: 'Comparing with job requirements',
      status: 'pending',
      color: BrandColors.success,
      duration: 2000,
    },
    {
      id: '5',
      name: 'Location Analyzer',
      icon: 'location',
      description: 'Checking location compatibility',
      status: 'pending',
      color: '#4ECDC4',
      duration: 1500,
    },
    {
      id: '6',
      name: 'Fairness Agent',
      icon: 'shield-checkmark',
      description: 'Ensuring unbiased evaluation',
      status: 'pending',
      color: '#95E1D3',
      duration: 2000,
    },
    {
      id: '7',
      name: 'Referee Agent',
      icon: 'trophy',
      description: 'Making final recommendations',
      status: 'pending',
      color: BrandColors.warning,
      duration: 2500,
    },
  ]);

  const [currentAgent, setCurrentAgent] = useState(0);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [shortlistedCount, setShortlistedCount] = useState(0);
  const [totalApplicants, setTotalApplicants] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startAIProcessing();
  }, []);

  const startAIProcessing = async () => {
    try {
      console.log('Starting AI processing for jobId:', jobId);
      
      // Start the API call
      const apiPromise = shortlistAPI.runAIShortlisting(jobId as string);
      
      // Simulate agent progression for UI
      for (let i = 0; i < agents.length; i++) {
        setCurrentAgent(i);
        
        // Update current agent to processing
        setAgents(prev => prev.map((agent, idx) => 
          idx === i ? { ...agent, status: 'processing' } : agent
        ));

        // Wait for agent duration
        await new Promise(resolve => setTimeout(resolve, agents[i].duration));

        // Mark as completed
        setAgents(prev => prev.map((agent, idx) => 
          idx === i ? { ...agent, status: 'completed' } : agent
        ));
      }

      // Wait for API to complete
      console.log('Waiting for API response...');
      const result = await apiPromise;
      console.log('API result:', result);
      
      if (result.success) {
        setShortlistedCount(result.shortlistedCount || 0);
        setTotalApplicants(result.totalApplicants || 0);
        setProcessingComplete(true);
      } else {
        throw new Error(result.message || 'Failed to process');
      }

    } catch (err: any) {
      console.error('AI Processing error:', err);
      console.error('Error details:', {
        message: err.message,
        error: err.error,
        response: err.response,
        stack: err.stack
      });
      
      let errorMessage = 'Failed to process applications. Please try again.';
      
      if (err.message) {
        errorMessage = err.message;
      } else if (err.error) {
        errorMessage = err.error;
      }
      
      // Add helpful context
      if (errorMessage.includes('Network') || errorMessage.includes('network')) {
        errorMessage += '\n\nPlease check:\n• Backend server is running\n• AI Docker container is running';
      }
      
      setError(errorMessage);
      setAgents(prev => prev.map(agent => 
        agent.status === 'processing' ? { ...agent, status: 'error' } : agent
      ));
    }
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return 'checkmark-circle';
      case 'processing':
        return 'sync';
      case 'error':
        return 'close-circle';
      default:
        return 'time';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return BrandColors.success;
      case 'processing':
        return BrandColors.primary;
      case 'error':
        return '#EF4444';
      default:
        return BrandColors.textMuted;
    }
  };

  if (error) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center px-6">
        <Ionicons name="alert-circle" size={64} color="#EF4444" />
        <Text className="text-textPrimary text-xl font-bold mt-4 text-center">
          Processing Failed
        </Text>
        <Text className="text-textSecondary text-center mt-2 mb-6">
          {error}
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-primary px-8 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (processingComplete) {
    return (
      <View className="flex-1 bg-gray-50">
        <LinearGradient
          colors={[BrandColors.success, BrandColors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-6 pt-16 pb-8"
        >
          <View className="items-center">
            <View className="bg-white w-20 h-20 rounded-full items-center justify-center mb-4">
              <Ionicons name="checkmark" size={48} color={BrandColors.success} />
            </View>
            <Text className="text-white text-2xl font-bold mb-2">
              AI Analysis Complete!
            </Text>
            <Text className="text-white/90 text-sm text-center">
              All agents have finished processing
            </Text>
          </View>
        </LinearGradient>

        <View className="flex-1 px-6 pt-6">
          {/* Results Card */}
          <View className="bg-white rounded-3xl p-6 mb-4 shadow-sm">
            <Text className="text-textPrimary text-xl font-bold mb-4">
              Results Summary
            </Text>
            
            <View className="flex-row items-center justify-between py-4 border-b border-gray-100">
              <Text className="text-textSecondary">Total Applicants</Text>
              <Text className="text-textPrimary text-2xl font-bold">{totalApplicants}</Text>
            </View>
            
            <View className="flex-row items-center justify-between py-4">
              <Text className="text-textSecondary">Shortlisted</Text>
              <View className="flex-row items-center">
                <Ionicons name="star" size={20} color={BrandColors.warning} />
                <Text className="text-primary text-2xl font-bold ml-2">{shortlistedCount}</Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            onPress={() => {
              // Navigate back to applicants screen and trigger refresh
              router.replace({
                pathname: '/(recruiter)/applicants/[jobId]',
                params: { 
                  jobId: jobId as string,
                  refresh: Date.now().toString() // Force refresh trigger
                }
              });
            }}
            className="bg-primary rounded-2xl py-4 px-6 mb-3"
          >
            <Text className="text-white text-center font-bold text-lg">
              View Shortlisted Candidates
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-gray-100 rounded-2xl py-4 px-6"
          >
            <Text className="text-textPrimary text-center font-semibold">
              Back to Jobs
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={[BrandColors.secondary, BrandColors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-6 pt-16 pb-6"
      >
        <View className="items-center mb-5">
          <Text className="text-white text-2xl font-bold mb-2 text-center">
            AI Multi-Agent Analysis
          </Text>
          <Text className="text-white/90 text-sm text-center">
            {agents.length} specialized agents working together
          </Text>
        </View>
      </LinearGradient>

      {/* Overall Progress */}
      <View className="px-6 mb-4">
        <View className="bg-white rounded-2xl p-5 shadow-sm">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-textPrimary font-semibold">
              Overall Progress
            </Text>
            <Text className="text-primary font-bold text-lg">
              {agents.filter(a => a.status === 'completed').length}/{agents.length} Completed
            </Text>
          </View>
          <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <View
              className="h-full bg-primary rounded-full"
              style={{
                width: `${(agents.filter(a => a.status === 'completed').length / agents.length) * 100}%`
              }}
            />
          </View>
        </View>
      </View>

      {/* Agents List */}
      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
      >
        {agents.map((agent, index) => (
          <View
            key={agent.id}
            className="bg-white rounded-2xl p-5 mb-3 shadow-sm"
            style={{
              opacity: agent.status === 'pending' ? 0.6 : 1,
            }}
          >
            <View className="flex-row items-center">
              {/* Icon */}
              <View
                className="w-14 h-14 rounded-full items-center justify-center mr-4"
                style={{
                  backgroundColor: agent.status === 'processing' 
                    ? `${agent.color}20` 
                    : agent.status === 'completed'
                    ? `${BrandColors.success}20`
                    : '#F3F4F6',
                }}
              >
                <Ionicons
                  name={getStatusIcon(agent.status)}
                  size={28}
                  color={
                    agent.status === 'completed'
                      ? BrandColors.success
                      : agent.status === 'processing'
                      ? agent.color
                      : BrandColors.textMuted
                  }
                />
              </View>

              {/* Content */}
              <View className="flex-1">
                <Text className="text-textPrimary font-bold text-base mb-1">
                  {agent.name}
                </Text>
                <Text
                  className="text-sm"
                  style={{
                    color: agent.status === 'processing' ? agent.color : BrandColors.textSecondary,
                  }}
                >
                  {agent.description}
                </Text>
              </View>

              {/* Status Badge */}
              <View
                className="px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor:
                    agent.status === 'completed'
                      ? `${BrandColors.success}15`
                      : agent.status === 'processing'
                      ? `${agent.color}15`
                      : '#F3F4F6',
                }}
              >
                <Text
                  className="text-xs font-semibold capitalize"
                  style={{
                    color:
                      agent.status === 'completed'
                        ? BrandColors.success
                        : agent.status === 'processing'
                        ? agent.color
                        : BrandColors.textMuted,
                  }}
                >
                  {agent.status}
                </Text>
              </View>
            </View>

            {/* Processing Indicator */}
            {agent.status === 'processing' && (
              <View className="mt-3 pt-3 border-t border-gray-100">
                <View className="flex-row items-center">
                  <View className="flex-1 mr-3">
                    <View className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: agent.color,
                          width: '60%',
                        }}
                      />
                    </View>
                  </View>
                  <Ionicons name="sync" size={16} color={agent.color} />
                </View>
              </View>
            )}
          </View>
        ))}

        <View className="h-6" />
      </ScrollView>
    </View>
  );
}
