import { View, Text, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";

export default function RecruiterDashboard() {
  return (
    <ScrollView className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900">
        Recruiter Dashboard
      </Text>

      <Text className="text-slate-500 mt-2">
        Manage your hiring process with HireHub.
      </Text>

      <Pressable
        onPress={() => router.push("/post-job")}
        className="bg-blue-600 p-5 rounded-2xl mt-6"
      >
        <Text className="text-white text-xl font-bold">+ Post a Job</Text>
        <Text className="text-blue-100 mt-2">
          Find the right candidates for your company.
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/recruiter-applications")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">Applications</Text>
        <Text className="text-slate-500 mt-1">
          Review candidate applications
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/profile")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">My Profile</Text>
        <Text className="text-slate-500 mt-1">Manage your profile</Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/company-profile")}
        className="mb-3 rounded-xl bg-white p-4"
      >
        <Text className="text-lg font-bold text-gray-900">Company Profile</Text>
        <Text className="mt-1 text-gray-500">
          Manage your company information
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/my-posted-jobs")}
        className="mb-3 rounded-xl bg-white p-4"
      >
        <Text className="text-lg font-bold text-gray-900">My Posted Jobs</Text>
        <Text className="mt-1 text-gray-500">
          View, close or manage your job postings
        </Text>
      </Pressable>

      <Text className="text-xl font-bold text-slate-900 mt-8 mb-4">
        Recruitment
      </Text>

      {[
        { title: "My Job Listings", subtitle: "Manage your posted jobs" },
        { title: "Applications", subtitle: "Review candidate applications" },
        { title: "Company Profile", subtitle: "Manage company information" },
      ].map((item) => (
        <View
          key={item.title}
          className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
        >
          <Text className="font-bold text-lg text-slate-900">{item.title}</Text>
          <Text className="text-slate-500 mt-1">{item.subtitle}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
