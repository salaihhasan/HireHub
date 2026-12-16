import { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from "react-native";
import { router, useFocusEffect } from "expo-router";

import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import {
  fetchSavedJobs,
  removeSavedJob,
} from "../src/services/savedJobService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { getErrorMessage } from "../src/utils/getErrorMessage";

interface SavedJobItem {
  id: string;
  job_id: string;
  jobs?: {
    id: string;
    title: string;
    company: string;
    location: string;
    salary: string;
    type: string;
  } | null;
}

export default function SavedJobsScreen() {
  const { loading: authLoading, isAuthorized } = useRequireAuth(["job_seeker"]);
  const [jobs, setJobs] = useState<SavedJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadJobs = useCallback(async (isRefresh = false) => {
    try {
      setErrorMsg(null);
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await fetchSavedJobs();
      setJobs((data || []) as unknown as SavedJobItem[]);
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to load saved jobs."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAuthorized) {
        loadJobs();
      }
    }, [isAuthorized, loadJobs])
  );

  const handleRemove = async (id: string) => {
    setErrorMsg(null);
    try {
      await removeSavedJob(id);
      setJobs((previous) => previous.filter((item) => item.id !== id));
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to remove saved job."));
    }
  };

  if (authLoading || loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900 mb-4">
        Saved Jobs
      </Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadJobs(true)}
            tintColor="#2563EB"
          />
        }
        renderItem={({ item }) => (
          <View className="bg-white p-5 rounded-xl border border-slate-200 mb-4">
            <Pressable
              onPress={() => {
                if (item.jobs?.id) {
                  router.push({
                    pathname: "/job-details",
                    params: { id: item.jobs.id },
                  });
                }
              }}
            >
              <Text className="text-lg font-bold text-slate-900">
                {item.jobs?.title || "Job"}
              </Text>
              <Text className="text-slate-500 mt-1">
                {item.jobs?.company || "Company"}
              </Text>
              <Text className="text-slate-500 mt-2">
                {item.jobs?.location} · {item.jobs?.type}
              </Text>
            </Pressable>

            <View className="flex-row gap-3 mt-4">
              {item.jobs?.id ? (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/job-details",
                      params: { id: item.jobs!.id },
                    })
                  }
                  className="bg-blue-50 px-4 py-2 rounded-lg"
                >
                  <Text className="text-blue-600 font-semibold">
                    View Details
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => handleRemove(item.id)}
                className="bg-red-50 px-4 py-2 rounded-lg"
              >
                <Text className="text-red-600 font-semibold">Remove</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center py-12">
            <Text className="text-lg font-bold text-slate-700">
              No saved jobs
            </Text>
            <Text className="text-slate-500 mt-2 text-center">
              You haven't saved any jobs yet.
            </Text>
          </View>
        }
      />
    </View>
  );
}
