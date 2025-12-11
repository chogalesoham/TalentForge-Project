import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Button, Input, Card } from '@/components/ui';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { applicationAPI } from '@/services/applications';

export default function ApplyJobScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const jobId = params.jobId as string;
  const { user } = useAuth();

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  
  // File state
  const [resumeFile, setResumeFile] = useState<any>(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingExisting, setCheckingExisting] = useState(true);

  useEffect(() => {
    // Pre-fill user data
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      if (user.skills && Array.isArray(user.skills)) {
        setSkills(user.skills.join(', '));
      }
    }
    
    // Check if user already applied
    checkExistingApplication();
  }, [user, jobId]);

  const checkExistingApplication = async () => {
    if (!user?.id || !jobId) return;
    
    try {
      setCheckingExisting(true);
      const hasApplied = await applicationAPI.checkIfApplied(user.id, jobId);
      if (hasApplied) {
        Alert.alert(
          'Already Applied',
          'You have already applied for this job. You can view your application status in your profile.',
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      }
    } catch (error) {
      console.log('Error checking existing application:', error);
    } finally {
      setCheckingExisting(false);
    }
  };

  const handleFileUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        // Check file size (5MB limit)
        if (file.size && file.size > 5 * 1024 * 1024) {
          Alert.alert('Error', 'File size must be less than 5MB');
          return;
        }

        setResumeFile(file);
        setResumeUploaded(true);
        Alert.alert('Success', 'Resume selected successfully!');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }
    if (!experienceYears.trim() || isNaN(Number(experienceYears))) {
      Alert.alert('Error', 'Please enter valid years of experience');
      return;
    }
    if (!education.trim()) {
      Alert.alert('Error', 'Please enter your education');
      return;
    }
    if (!resumeFile) {
      Alert.alert('Error', 'Please upload your resume');
      return;
    }

    try {
      setLoading(true);

      const applicationData = {
        jobId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        experienceYears: Number(experienceYears),
        education: education.trim(),
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        coverLetter: coverLetter.trim(),
        githubProfile: githubUrl.trim(),
      };

      const response = await applicationAPI.submitApplication(applicationData, resumeFile);

      if (response.success) {
        Alert.alert(
          'Application Submitted!',
          'Your application has been successfully submitted. We\'ll notify you about the next steps.',
          [
            {
              text: 'OK',
              onPress: () => router.push('/(applicant)/home'),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      Alert.alert(
        'Submission Failed',
        error.message || 'Failed to submit application. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (checkingExisting) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-textSecondary">Checking application status...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white border-b border-border px-6 pt-12 pb-4">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.textPrimary} />
          </TouchableOpacity>
          <Text className="text-textPrimary text-xl font-bold ml-4">
            Apply for Job
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 px-6 py-6">
        {/* Progress Indicator */}
        <View className="mb-6">
          <View className="flex-row justify-between mb-2">
            <Text className="text-textSecondary text-sm">Application Progress</Text>
            <Text className="text-primary text-sm font-semibold">50%</Text>
          </View>
          <View className="h-2 bg-surface rounded-full overflow-hidden">
            <View className="h-full w-1/2 bg-primary rounded-full" />
          </View>
        </View>

        {/* Personal Information */}
        <View className="mb-6">
          <Text className="text-textPrimary font-semibold text-base mb-3">
            Personal Information *
          </Text>
          
          <Input
            label="Full Name"
            placeholder="John Doe"
            value={name}
            onChangeText={setName}
            icon={<Ionicons name="person-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Email"
            placeholder="john@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Ionicons name="mail-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Phone Number"
            placeholder="+1 234 567 8900"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            icon={<Ionicons name="call-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Years of Experience"
            placeholder="3"
            value={experienceYears}
            onChangeText={setExperienceYears}
            keyboardType="numeric"
            icon={<Ionicons name="briefcase-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Education"
            placeholder="Bachelor's in Computer Science"
            value={education}
            onChangeText={setEducation}
            icon={<Ionicons name="school-outline" size={20} color={BrandColors.textSecondary} />}
            containerClassName="mb-4"
          />

          <Input
            label="Skills (comma-separated)"
            placeholder="JavaScript, React, Node.js"
            value={skills}
            onChangeText={setSkills}
            multiline
            icon={<Ionicons name="code-outline" size={20} color={BrandColors.textSecondary} />}
          />
        </View>

        {/* Resume Upload */}
        <View className="mb-6">
          <Text className="text-textPrimary font-semibold text-base mb-3">
            Upload Resume *
          </Text>
          {!resumeUploaded ? (
            <TouchableOpacity
              onPress={handleFileUpload}
              className="border-2 border-dashed border-primary/30 rounded-card p-8 items-center bg-primary/5"
            >
              <Ionicons name="cloud-upload-outline" size={48} color={BrandColors.primary} />
              <Text className="text-primary font-semibold mt-3 mb-1">
                Click to upload resume
              </Text>
              <Text className="text-textSecondary text-sm">
                PDF, DOC, DOCX (Max 5MB)
              </Text>
            </TouchableOpacity>
          ) : (
            <Card className="bg-success/5 border-success/20">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="w-12 h-12 bg-success/10 rounded-button items-center justify-center">
                    <Ionicons name="document-text" size={24} color={BrandColors.success} />
                  </View>
                  <View>
                    <Text className="text-textPrimary font-semibold">{resumeFile?.name || 'Resume.pdf'}</Text>
                    <Text className="text-textSecondary text-sm">
                      {resumeFile?.size ? `${(resumeFile.size / (1024 * 1024)).toFixed(2)} MB` : '2.4 MB'}
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={handleFileUpload}>
                    <Ionicons name="refresh" size={24} color={BrandColors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => {
                    setResumeUploaded(false);
                    setResumeFile(null);
                  }}>
                    <Ionicons name="trash-outline" size={24} color={BrandColors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          )}
        </View>

        {/* Links */}
        <View className="mb-6">
          <Text className="text-textPrimary font-semibold text-base mb-3">
            GitHub Profile (Optional)
          </Text>
          
          <Input
            label="GitHub Profile"
            placeholder="https://github.com/username"
            value={githubUrl}
            onChangeText={setGithubUrl}
            icon={<Ionicons name="logo-github" size={20} color={BrandColors.textSecondary} />}
          />
        </View>

        {/* Cover Letter */}
        <View className="mb-6">
          <Text className="text-textPrimary font-semibold text-base mb-3">
            Cover Letter (Optional)
          </Text>
          <View className="bg-surface border border-border rounded-card p-4">
            <Text className="text-textSecondary text-sm mb-2">
              Tell us why you're a great fit for this position
            </Text>
            <Input
              placeholder="Write your cover letter here..."
              value={coverLetter}
              onChangeText={setCoverLetter}
              multiline
              numberOfLines={8}
              className="min-h-32"
              style={{ textAlignVertical: 'top' }}
            />
            <Text className="text-textSecondary text-xs mt-2">
              {coverLetter.length} / 500 characters
            </Text>
          </View>
        </View>

        {/* Info Card */}
        <Card className="mb-6 bg-primary/5 border-primary/20">
          <View className="flex-row gap-3">
            <Ionicons name="information-circle" size={24} color={BrandColors.primary} />
            <View className="flex-1">
              <Text className="text-textPrimary font-semibold mb-1">
                AI-Powered Screening
              </Text>
              <Text className="text-textSecondary text-sm">
                Your application will be reviewed by our AI system along with human recruiters to ensure fair evaluation.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="bg-white border-t border-border px-6 py-4">
        <Button
          title={loading ? 'Submitting...' : 'Submit Application'}
          onPress={handleSubmit}
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          disabled={!resumeUploaded}
          icon={<Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />}
        />
      </View>
    </View>
  );
}
