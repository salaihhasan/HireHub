import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { useAuth } from "../src/context/AuthContext";

export default function RecruiterDashboard() {
  const { profile, loading, isAuthorized } = useRequireAuth(["recruiter"]);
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
        Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}
      </Text>

      <Text className="text-slate-500 mt-2">
        {profile?.company_name
          ? `Managing hiring for ${profile.company_name}`
          : "Manage your hiring process with HireHub."}
      </Text>

      <Pressable
        onPress={() => router.push("/post-job")}
        className="bg-blue-600 p-5 rounded-2xl mt-6 mb-4"
      >
        <Text className="text-white text-xl font-bold">+ Post a Job</Text>
        <Text className="text-blue-100 mt-2">
          Find the right candidates for your company.
        </Text>
      </Pressable>

      <Text className="text-lg font-bold text-slate-900 mt-2 mb-3">
        Recruitment
      </Text>

      <Pressable
        onPress={() => router.push("/my-posted-jobs")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">My Posted Jobs</Text>
        <Text className="text-slate-500 mt-1">
          View, edit, close or manage your job postings
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/recruiter-applications")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">Applications</Text>
        <Text className="text-slate-500 mt-1">
          Review candidate applications and resumes
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/company-profile")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">
          Company Profile
        </Text>
        <Text className="text-slate-500 mt-1">
          Manage your company information
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/profile")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-6"
      >
        <Text className="font-bold text-lg text-slate-900">My Profile</Text>
        <Text className="text-slate-500 mt-1">
          Manage your personal account details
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
