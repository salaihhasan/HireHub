
import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";

import {
  fetchRecruiterApplications,
  updateApplicationStatus,
  ApplicationStatus,
} from "../src/services/applicationService";

export default function RecruiterApplicationsScreen() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    try {
      const data = await fetchRecruiterApplications();
      setApplications(data || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const changeStatus = async (
    id: string,
    status: ApplicationStatus
  ) => {
    try {
      await updateApplicationStatus(id, status);

      setApplications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );

      Alert.alert("Updated", `Application marked as ${status}.`);
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900 mb-5">
        Received Applications
      </Text>

      <FlatList
        data={applications}
        keyExtractor={(item) => item.id}
        onRefresh={loadApplications}
        refreshing={false}
        renderItem={({ item }) => (
          <View className="bg-white p-5 rounded-xl border border-slate-200 mb-4">
            <Text className="text-lg font-bold text-slate-900">
              {item.profiles?.full_name || "Candidate"}
            </Text>

            <Text className="text-slate-500 mt-1">
              {item.profiles?.email || "Email unavailable"}
            </Text>

            <Text className="text-blue-600 font-semibold mt-3">
              Applied for: {item.jobs?.title}
            </Text>

            <Text className="text-slate-600 mt-3">
              Status: {item.status}
            </Text>

            {item.cover_letter ? (
              <Text className="text-slate-500 mt-2">
                Cover Letter: {item.cover_letter}
              </Text>
            ) : null}

            <View className="flex-row flex-wrap gap-2 mt-4">
              <Pressable
                onPress={() => changeStatus(item.id, "Shortlisted")}
                className="bg-green-600 px-4 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold">
                  Shortlist
                </Text>
              </Pressable>

              <Pressable
                onPress={() => changeStatus(item.id, "Rejected")}
                className="bg-red-600 px-4 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold">
                  Reject
                </Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-center text-slate-500 mt-10">
            No applications received yet.
          </Text>
        }
      />
    </View>
  );
}
