import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { useAuth } from "../src/context/AuthContext";

export default function SeekerDashboard() {
  const { profile, loading, isAuthorized } = useRequireAuth(["job_seeker"]);
  const { signOut } = useAuth();

  if (loading || !isAuthorized) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <Text className="text-2xl font-bold text-slate-900">
        Welcome{profile?.full_name ? `, ${profile.full_name}` : " to HireHub"}
      </Text>

      <Text className="text-slate-500 mt-2">
        Find your next career opportunity.
      </Text>

      <Pressable
        onPress={() => router.push("/jobs")}
        className="bg-blue-600 p-5 rounded-2xl mt-6 mb-4"
      >
        <Text className="text-white text-xl font-bold">Explore Jobs</Text>
        <Text className="text-blue-100 mt-2">
          Discover opportunities matching your skills.
        </Text>
      </Pressable>

      <Text className="text-lg font-bold text-slate-900 mt-2 mb-3">
        My Career
      </Text>

      <Pressable
        onPress={() => router.push("/my-applications")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">
          My Applications
        </Text>
        <Text className="text-slate-500 mt-1">
          Track your submitted job applications
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/saved-jobs")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">Saved Jobs</Text>
        <Text className="text-slate-500 mt-1">Jobs saved for later</Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/profile")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-6"
      >
        <Text className="font-bold text-lg text-slate-900">
          My Profile & Resume
        </Text>
        <Text className="text-slate-500 mt-1">
          Manage your profile details and upload your PDF resume
        </Text>
      </Pressable>

      <Pressable
        onPress={signOut}
        className="border border-red-200 bg-red-50 rounded-xl p-4 items-center"
      >
        <Text className="text-red-600 font-semibold">Logout</Text>
      </Pressable>
    </ScrollView>
  );
}
