import { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from "react-native";
import { router, useFocusEffect } from "expo-router";

import { fetchMyApplications } from "../src/services/applicationService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { getErrorMessage } from "../src/utils/getErrorMessage";

interface ApplicationItem {
  id: string;
  status: string;
  cover_letter?: string | null;
  created_at: string;
  jobs?: {
    id: string;
    title: string;
    company: string;
    location: string;
    salary: string;
    type: string;
  } | null;
}

export default function MyApplicationsScreen() {
  const { loading: authLoading, isAuthorized } = useRequireAuth(["job_seeker"]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadApplications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const data = await fetchMyApplications();
      setApplications((data || []) as ApplicationItem[]);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load applications."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAuthorized) {
        loadApplications();
      }
    }, [isAuthorized, loadApplications])
  );

  const getStatusStyle = (status: string) => {
    if (status === "Shortlisted") return "bg-green-100 text-green-700";
    if (status === "Rejected") return "bg-red-100 text-red-700";
    return "bg-blue-100 text-blue-700";
  };

  if (authLoading || loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-slate-500">Loading applications...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900 mb-5">
        My Applications
      </Text>

      {error ? (
        <View className="items-center py-10">
          <Text className="text-red-600 mb-4 text-center">{error}</Text>
          <Pressable
            onPress={() => loadApplications()}
            className="bg-blue-600 px-5 py-3 rounded-xl"
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={applications}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadApplications(true)}
              tintColor="#2563EB"
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                if (item.jobs?.id) {
                  router.push({
                    pathname: "/job-details",
                    params: { id: item.jobs.id },
                  });
                }
              }}
              className="bg-white rounded-xl p-5 mb-4 border border-slate-200"
            >
              <Text className="text-lg font-bold text-slate-900">
                {item.jobs?.title || "Job"}
              </Text>

              <Text className="text-slate-500 mt-1">
                {item.jobs?.company || "Company"}
              </Text>

              <Text className="text-slate-500 mt-2">
                {item.jobs?.location} {item.jobs?.type ? `· ${item.jobs.type}` : ""}
              </Text>

              <View className="flex-row items-center justify-between mt-4">
                <Text className="text-slate-500 text-sm">
                  Application Status
                </Text>

                <Text
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${getStatusStyle(
                    item.status
                  )}`}
                >
                  {item.status}
                </Text>
              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-lg font-bold text-slate-700">
                No applications yet
              </Text>
              <Text className="text-slate-500 mt-2 text-center">
                You haven't applied for any jobs yet.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
