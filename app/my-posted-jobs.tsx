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
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import {
  fetchRecruiterJobs,
  updateJobStatus,
  deleteJob,
  JobRecord,
} from "../src/services/jobService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { getErrorMessage } from "../src/utils/getErrorMessage";

export default function MyPostedJobsScreen() {
  const { user, loading: authLoading, isAuthorized } =
    useRequireAuth(["recruiter"]);

  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    if (!user) return;
    try {
      setErrorMsg(null);
      const result = await fetchRecruiterJobs(user.id);
      setJobs((result || []) as JobRecord[]);
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to load your jobs."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      if (isAuthorized) {
        loadJobs();
      }
    }, [isAuthorized, loadJobs])
  );

  const handleStatusChange = (job: JobRecord) => {
    const nextStatus = job.status === "open" ? "closed" : "open";

    Alert.alert(
      `${nextStatus === "closed" ? "Close" : "Reopen"} Job`,
      `Are you sure you want to ${
        nextStatus === "closed" ? "close" : "reopen"
      } this job?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            setErrorMsg(null);
            try {
              await updateJobStatus(job.id, nextStatus);
              await loadJobs();
            } catch (error) {
              setErrorMsg(getErrorMessage(error, "Unable to update job."));
            }
          },
        },
      ]
    );
  };

  const handleDelete = (job: JobRecord) => {
    Alert.alert(
      "Delete Job",
      "This will permanently delete the job and its related applications. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setErrorMsg(null);
            try {
              await deleteJob(job.id);
              await loadJobs();
            } catch (error) {
              setErrorMsg(getErrorMessage(error, "Unable to delete job."));
            }
          },
        },
      ]
    );
  };

  if (authLoading || loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-slate-500">Loading your jobs...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadJobs();
          }}
          tintColor="#2563EB"
        />
      }
    >
      <Text className="text-2xl font-bold text-slate-900">My Posted Jobs</Text>
      <Text className="mb-5 mt-2 text-slate-500">
        Manage the jobs you have published.
      </Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      <Pressable
        onPress={() => router.push("/post-job")}
        className="mb-5 items-center rounded-xl bg-blue-600 py-4"
      >
        <Text className="font-bold text-white">+ Post a New Job</Text>
      </Pressable>

      {jobs.length === 0 ? (
        <View className="items-center rounded-2xl bg-white p-8 border border-slate-200">
          <Text className="text-lg font-bold text-slate-800">
            No jobs posted yet
          </Text>
          <Text className="mt-2 text-center text-slate-500">
            Your published jobs will appear here.
          </Text>
        </View>
      ) : (
        jobs.map((job) => (
          <View
            key={job.id}
            className="mb-4 rounded-2xl bg-white p-4 border border-slate-200"
          >
            <View className="flex-row items-start justify-between">
              <View className="mr-3 flex-1">
                <Text className="text-lg font-bold text-slate-900">
                  {job.title}
                </Text>
                <Text className="mt-1 text-slate-600">{job.company}</Text>
              </View>

              <View
                className={`rounded-full px-3 py-1 ${
                  job.status === "open" ? "bg-green-100" : "bg-slate-200"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    job.status === "open" ? "text-green-700" : "text-slate-600"
                  }`}
                >
                  {job.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text className="mt-3 text-sm text-slate-500">
              {job.location} • {job.type}
            </Text>
            <Text className="mt-1 text-sm text-slate-500">{job.salary}</Text>

            <View className="mt-4 flex-row flex-wrap gap-2">
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/edit-job",
                    params: { id: job.id },
                  })
                }
                className="rounded-lg bg-slate-100 px-4 py-2.5"
              >
                <Text className="font-semibold text-slate-700">Edit</Text>
              </Pressable>

              <Pressable
                onPress={() => handleStatusChange(job)}
                className="rounded-lg bg-blue-50 px-4 py-2.5"
              >
                <Text className="font-semibold text-blue-700">
                  {job.status === "open" ? "Close Job" : "Reopen Job"}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/recruiter-applications",
                    params: { jobId: job.id, jobTitle: job.title },
                  })
                }
                className="rounded-lg bg-purple-50 px-4 py-2.5"
              >
                <Text className="font-semibold text-purple-700">
                  Applications
                </Text>
              </Pressable>

              <Pressable
                onPress={() => handleDelete(job)}
                className="rounded-lg bg-red-50 px-4 py-2.5"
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
