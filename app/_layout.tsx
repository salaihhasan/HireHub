import "../global.css";
import { Stack } from "expo-router";
import { AuthProvider } from "../src/context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#FFFFFF",
          },
          headerTintColor: "#0F172A",
          headerTitleStyle: {
            fontWeight: "600",
          },
          contentStyle: {
            backgroundColor: "#F8FAFC",
          },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "Login" }} />
        <Stack.Screen name="register" options={{ title: "Create Account" }} />

        <Stack.Screen
          name="seeker-dashboard"
          options={{ title: "Dashboard", headerBackVisible: false }}
        />
        <Stack.Screen
          name="recruiter-dashboard"
          options={{ title: "Recruiter Dashboard", headerBackVisible: false }}
        />
        <Stack.Screen
          name="admin-dashboard"
          options={{ title: "Admin Dashboard", headerBackVisible: false }}
        />

        <Stack.Screen name="jobs" options={{ title: "Explore Jobs" }} />
        <Stack.Screen name="job-details" options={{ title: "Job Details" }} />
        <Stack.Screen
          name="my-applications"
          options={{ title: "My Applications" }}
        />
        <Stack.Screen name="saved-jobs" options={{ title: "Saved Jobs" }} />
        <Stack.Screen name="profile" options={{ title: "My Profile" }} />

        <Stack.Screen name="post-job" options={{ title: "Post a Job" }} />
        <Stack.Screen name="edit-job" options={{ title: "Edit Job" }} />
        <Stack.Screen
          name="my-posted-jobs"
          options={{ title: "My Posted Jobs" }}
        />
        <Stack.Screen
          name="recruiter-applications"
          options={{ title: "Received Applications" }}
        />
        <Stack.Screen
          name="company-profile"
          options={{ title: "Company Profile" }}
        />
      </Stack>
    </AuthProvider>
  );
}
