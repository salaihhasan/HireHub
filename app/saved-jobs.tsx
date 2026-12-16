
import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";

import {
  fetchSavedJobs,
  removeSavedJob,
} from "../src/services/savedJobService";

export default function SavedJobsScreen() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    try {
      const data = await fetchSavedJobs();
      setJobs(data || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unable to load saved jobs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleRemove = async (id: string) => {
    try {
      await removeSavedJob(id);
      setJobs((previous) => previous.filter((item) => item.id !== id));
    } catch (error) {
      Alert.alert("Error", "Unable to remove saved job.");
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900 mb-5">
        Saved Jobs
      </Text>

      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="bg-white p-5 rounded-xl border border-slate-200 mb-4">
            <Text className="text-lg font-bold text-slate-900">
              {item.jobs?.title}
            </Text>
            <Text className="text-slate-500 mt-1">
              {item.jobs?.company}
            </Text>
            <Text className="text-slate-500 mt-2">
              {item.jobs?.location} · {item.jobs?.type}
            </Text>

            <Pressable
              onPress={() => handleRemove(item.id)}
              className="mt-4 self-start bg-red-50 px-4 py-2 rounded-lg"
            >
              <Text className="text-red-600 font-semibold">
                Remove
              </Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-center text-slate-500 mt-10">
            You haven't saved any jobs yet.
          </Text>
        }
      />
    </View>
  );
}
