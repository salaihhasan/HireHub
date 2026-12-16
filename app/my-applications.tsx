
import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { fetchMyApplications } from "../src/services/applicationService";

export default function MyApplicationsScreen() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    try {
      const data = await fetchMyApplications();
      setApplications(data || []);
    } catch (error) {
      console.log("Applications error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const getStatusStyle = (status: string) => {
    if (status === "Shortlisted") return "bg-green-100 text-green-700";
    if (status === "Rejected") return "bg-red-100 text-red-700";
    return "bg-blue-100 text-blue-700";
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-slate-500">
          Loading applications...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-bold text-slate-900 mb-5">
        My Applications
      </Text>

      <FlatList
        data={applications}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={loadApplications}
          />
        }
        renderItem={({ item }) => (
          <View className="bg-white rounded-xl p-5 mb-4 border border-slate-200">
            <Text className="text-lg font-bold text-slate-900">
              {item.jobs?.title || "Job"}
            </Text>

            <Text className="text-slate-500 mt-1">
              {item.jobs?.company || "Company"}
            </Text>

            <Text className="text-slate-500 mt-2">
              {item.jobs?.location}
            </Text>

            <View className="flex-row items-center justify-between mt-4">
              <Text className="text-slate-500 text-sm">
                Application Status
              </Text>

              <Text
                className={`px-3 py-2 rounded-lg text-xs font-semibold ${getStatusStyle(item.status)}`}
              >
                {item.status}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-center text-slate-500 mt-10">
            You haven't applied for any jobs yet.
          </Text>
        }
      />
    </View>
  );
}
