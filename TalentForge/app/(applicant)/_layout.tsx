import { Stack } from 'expo-router';

export default function ApplicantLayout() {
  return (
    <Stack>
      <Stack.Screen name="home" options={{ headerShown: false }} />
      <Stack.Screen name="job-details/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="apply/[jobId]" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
    </Stack>
  );
}
