import { Stack } from 'expo-router';

export default function RecruiterLayout() {
  return (
    <Stack>
      <Stack.Screen name="dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      <Stack.Screen name="post-job" options={{ headerShown: false }} />
      <Stack.Screen name="applicants/[jobId]" options={{ headerShown: false }} />
      <Stack.Screen name="evaluation/[applicantId]" options={{ headerShown: false }} />
      <Stack.Screen name="ai-processing" options={{ headerShown: false }} />
      <Stack.Screen name="ai-results" options={{ headerShown: false }} />
    </Stack>
  );
}
