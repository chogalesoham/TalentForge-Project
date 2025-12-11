import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button, Input, Card, Tag, Chip } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { jobAPI } from '@/services/jobs';

export default function PostJobScreen() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState(user?.companyName || '');
  const [description, setDescription] = useState('');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('');
  const [jobType, setJobType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Internship'>('Full-time');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [logo, setLogo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const pickLogo = async () => {
    try {
      // Request permissions first
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow access to your photo library to upload a logo');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLogo(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleSubmit = async () => {
    if (!jobTitle || !description || !salary || !location || skills.length === 0) {
      Alert.alert('Error', 'Please fill in all required fields including at least one skill');
      return;
    }

    if (description.length < 50) {
      Alert.alert('Error', 'Job description must be at least 50 characters');
      return;
    }

    try {
      setLoading(true);

      const jobData: any = {
        title: jobTitle.trim(),
        company: company.trim() || user?.companyName || 'Unknown Company',
        description: description.trim(),
        location: location.trim(),
        type: jobType,
        experience: experience.trim(),
        salary: salary.trim(),
        requiredSkills: skills,
        companyDescription: companyDescription.trim(),
      };

      // Add logo if selected
      if (logo) {
        jobData.logo = {
          uri: logo.uri,
          type: logo.type || logo.mimeType || 'image/jpeg',
          fileName: logo.fileName || `logo-${Date.now()}.jpg`,
        };
      }

      console.log('Submitting job data:', {
        ...jobData,
        logo: logo ? 'File attached' : 'No logo',
      });

      const response = await jobAPI.createJob(jobData);

      if (response.success) {
        Alert.alert(
          'Success!',
          'Job posted successfully. You can now start reviewing applicants.',
          [
            {
              text: 'OK',
              onPress: () => router.push('/(recruiter)/dashboard'),
            },
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to post job');
      }
    } catch (error: any) {
      console.error('Create job error:', error);
      
      let errorMessage = 'Failed to post job. Please try again.';
      
      if (error.message) {
        if (error.message.includes('Network')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timeout. Please try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white border-b border-border px-6 pt-12 pb-4">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text className="text-textPrimary text-xl font-bold ml-4">
            Post a New Job
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 px-6 py-6">
        {/* Basic Info */}
        <View className="mb-6">
          <Text className="text-textPrimary font-bold text-lg mb-4">
            Basic Information
          </Text>

          <Input
            label="Job Title *"
            placeholder="e.g. Senior React Native Developer"
            value={jobTitle}
            onChangeText={setJobTitle}
            containerClassName="mb-4"
          />

          <View className="mb-4">
            <Text className="text-textPrimary font-medium text-sm mb-2">
              Job Description *
            </Text>
            <View className="bg-surface border border-border rounded-card p-4">
              <Input
                placeholder="Describe the role, responsibilities, and requirements..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={10}
                className="min-h-40"
                style={{ textAlignVertical: 'top' }}
              />
            </View>
          </View>
        </View>

        {/* Job Details */}
        <View className="mb-6">
          <Text className="text-textPrimary font-bold text-lg mb-4">
            Job Details
          </Text>

          <View className="mb-4">
            <Text className="text-textPrimary font-medium text-sm mb-2">
              Job Type *
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(['Full-time', 'Part-time', 'Contract', 'Internship'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setJobType(type)}
                  className={`px-4 py-2 rounded-button border ${
                    jobType === type
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text
                    className={jobType === type ? 'text-white' : 'text-textPrimary'}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Input
            label="Location *"
            placeholder="e.g. San Francisco, CA or Remote"
            value={location}
            onChangeText={setLocation}
            icon={<Ionicons name="location-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Salary Range *"
            placeholder="e.g. $80k - $120k"
            value={salary}
            onChangeText={setSalary}
            icon={<Ionicons name="cash-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Experience Required"
            placeholder="e.g. 3-5 years"
            value={experience}
            onChangeText={setExperience}
            icon={<Ionicons name="time-outline" size={20} color={BrandColors.textSecondary} />}
          />
        </View>

        {/* Required Skills */}
        <View className="mb-6">
          <Text className="text-textPrimary font-bold text-lg mb-4">
            Required Skills
          </Text>

          <View className="flex-row gap-2 mb-3">
            <Input
              placeholder="Add a skill (e.g. React Native)"
              value={skillInput}
              onChangeText={setSkillInput}
              onSubmitEditing={addSkill}
              containerClassName="flex-1"
            />
            <Button
              title="Add"
              onPress={addSkill}
              variant="primary"
              size="md"
            />
          </View>

          {skills.length > 0 && (
            <View className="flex-row flex-wrap gap-2">
              {skills.map((skill, index) => (
                <Tag
                  key={index}
                  label={skill}
                  variant="primary"
                  onRemove={() => removeSkill(skill)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Company Info */}
        <View className="mb-6">
          <Text className="text-textPrimary font-bold text-lg mb-4">
            Company Information
          </Text>

          <Input
            label="Company Name"
            placeholder="Your company name"
            value={company}
            onChangeText={setCompany}
            containerClassName="mb-4"
          />

          <View className="mb-4">
            <Text className="text-textPrimary font-medium text-sm mb-2">
              Company Description (Optional)
            </Text>
            <View className="bg-surface border border-border rounded-card p-4">
              <Input
                placeholder="Brief description about your company..."
                value={companyDescription}
                onChangeText={setCompanyDescription}
                multiline
                numberOfLines={4}
                className="min-h-20"
                style={{ textAlignVertical: 'top' }}
              />
            </View>
          </View>

          <Text className="text-textPrimary font-medium text-sm mb-2">
            Company Logo (Optional)
          </Text>
          <TouchableOpacity 
            onPress={pickLogo}
            className="border-2 border-dashed border-primary/30 rounded-card p-6 items-center bg-primary/5 mb-4"
          >
            {logo ? (
              <View className="items-center">
                <Image 
                  source={{ uri: logo.uri }} 
                  style={{ width: 100, height: 100, borderRadius: 12 }}
                />
                <Text className="text-primary font-semibold mt-2">
                  Tap to change logo
                </Text>
              </View>
            ) : (
              <>
                <Ionicons name="image-outline" size={40} color={BrandColors.primary} />
                <Text className="text-primary font-semibold mt-2">
                  Upload Company Logo
                </Text>
                <Text className="text-textSecondary text-sm">
                  PNG, JPG (Max 5MB)
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* AI Info Card */}
        <Card className="mb-6 bg-secondary/5 border-secondary/20">
          <View className="flex-row gap-3">
            <Ionicons name="sparkles" size={24} color={BrandColors.secondary} />
            <View className="flex-1">
              <Text className="text-textPrimary font-semibold mb-1">
                AI-Powered Screening Enabled
              </Text>
              <Text className="text-textSecondary text-sm">
                Applications will be automatically reviewed by our AI system to help you identify the best candidates faster.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="bg-white border-t border-border px-6 py-4">
        <View className="flex-row gap-3">
          <Button
            title="Save Draft"
            onPress={() => router.back()}
            variant="outline"
            size="lg"
            className="flex-1"
          />
          <Button
            title={loading ? 'Publishing...' : 'Publish Job'}
            onPress={handleSubmit}
            variant="primary"
            size="lg"
            className="flex-1"
            loading={loading}
            icon={<Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />}
          />
        </View>
      </View>
    </View>
  );
}
