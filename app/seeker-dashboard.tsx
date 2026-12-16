import { View, Text, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";

export default function SeekerDashboard() {
  return (
    <ScrollView className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900">
        Welcome to HireHub 👋
      </Text>

      <Text className="text-slate-500 mt-2">
        Find your next career opportunity.
      </Text>

      <Pressable
        onPress={() => router.push("/jobs")}
        className="bg-blue-600 p-5 rounded-2xl mt-6"
      >
        <Text className="text-white text-xl font-bold">Explore Jobs</Text>
        <Text className="text-blue-100 mt-2">
          Discover opportunities matching your skills.
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/my-applications")}
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">
          My Applications
        </Text>
        <Text className="text-slate-500 mt-1">Track your applications</Text>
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
        className="bg-white p-5 rounded-xl border border-slate-200 mb-3"
      >
        <Text className="font-bold text-lg text-slate-900">My Profile</Text>
        <Text className="text-slate-500 mt-1">Manage your profile</Text>
      </Pressable>

      <Text className="text-xl font-bold text-slate-900 mt-8 mb-4">
        My Career
      </Text>

      {[
        { title: "My Applications", subtitle: "Track your applications" },
        { title: "Saved Jobs", subtitle: "Jobs saved for later" },
        { title: "My Profile", subtitle: "Manage your profile" },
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
