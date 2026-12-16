import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { supabase } from "../src/lib/supabase";
import {
  fetchRecruiterJobs,
  updateJobStatus,
  deleteJob,
} from "../src/services/jobService";

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  status: "open" | "closed";
  created_at: string;
};

export default function MyPostedJobsScreen() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadJobs = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (error) throw error;
      if (!data.user) throw new Error("Please login first.");

      const result = await fetchRecruiterJobs(data.user.id);
      setJobs((result || []) as Job[]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Unable to load your jobs.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadJobs();
    }, [])
  );

  const handleStatusChange = (job: Job) => {
    const nextStatus = job.status === "open" ? "closed" : "open";

    Alert.alert(
      `${nextStatus === "closed" ? "Close" : "Reopen"} Job`,
      `Are you sure you want to ${nextStatus === "closed" ? "close" : "reopen"} this job?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              await updateJobStatus(job.id, nextStatus);
              await loadJobs();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Unable to update job.");
            }
          },
        },
      ]
    );
  };

  const handleDelete = (job: Job) => {
    Alert.alert(
      "Delete Job",
      "This will permanently delete the job and its related applications. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteJob(job.id);
              await loadJobs();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Unable to delete job.");
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" />
        <Text className="mt-3 text-gray-500">Loading your jobs...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50 px-5 pt-12"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => {
          setRefreshing(true);
          loadJobs();
        }} />
      }
    >
      <Pressable onPress={() => router.back()} className="mb-5">
        <Text className="font-semibold text-blue-600">← Back</Text>
      </Pressable>

      <Text className="text-2xl font-bold text-gray-900">My Posted Jobs</Text>
      <Text className="mb-6 mt-2 text-gray-500">
        Manage the jobs you have published.
      </Text>

      <Pressable
        onPress={() => router.push("/post-job")}
        className="mb-5 items-center rounded-xl bg-blue-600 py-4"
      >
        <Text className="font-bold text-white">+ Post a New Job</Text>
      </Pressable>

      {jobs.length === 0 ? (
        <View className="items-center rounded-2xl bg-white p-8">
          <Text className="text-lg font-bold text-gray-800">
            No jobs posted yet
          </Text>
          <Text className="mt-2 text-center text-gray-500">
            Your published jobs will appear here.
          </Text>
        </View>
      ) : (
        jobs.map((job) => (
          <View key={job.id} className="mb-4 rounded-2xl bg-white p-4">
            <View className="flex-row items-start justify-between">
              <View className="mr-3 flex-1">
                <Text className="text-lg font-bold text-gray-900">
                  {job.title}
                </Text>
                <Text className="mt-1 text-gray-600">{job.company}</Text>
              </View>

              <View
                className={`rounded-full px-3 py-1 ${
                  job.status === "open" ? "bg-green-100" : "bg-gray-200"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    job.status === "open" ? "text-green-700" : "text-gray-600"
                  }`}
                >
                  {job.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text className="mt-3 text-sm text-gray-500">
              {job.location} • {job.type}
            </Text>
            <Text className="mt-1 text-sm text-gray-500">{job.salary}</Text>

            <View className="mt-4 flex-row flex-wrap gap-2">
              <Pressable
                onPress={() => handleStatusChange(job)}
                className="rounded-lg bg-blue-50 px-4 py-3"
              >
                <Text className="font-semibold text-blue-700">
                  {job.status === "open" ? "Close Job" : "Reopen Job"}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/recruiter-applications")}
                className="rounded-lg bg-purple-50 px-4 py-3"
              >
                <Text className="font-semibold text-purple-700">
                  Applications
                </Text>
              </Pressable>

              <Pressable
                onPress={() => handleDelete(job)}
                className="rounded-lg bg-red-50 px-4 py-3"
              >
                <Text className="font-semibold text-red-700">Delete</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}