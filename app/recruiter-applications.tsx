import { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Linking,
} from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";

import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import {
  fetchRecruiterApplications,
  updateApplicationStatus,
  ApplicationStatus,
} from "../src/services/applicationService";
import { getResumeSignedUrl } from "../src/services/resumeService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { getErrorMessage } from "../src/utils/getErrorMessage";

interface RecruiterApplicationItem {
  id: string;
  status: ApplicationStatus;
  created_at: string;
  cover_letter?: string | null;
  profiles?: {
    full_name?: string | null;
    email?: string | null;
    phone?: string | null;
    headline?: string | null;
    location?: string | null;
    resume_path?: string | null;
  } | null;
  jobs?: {
    id: string;
    title: string;
    company?: string;
    recruiter_id: string;
  } | null;
}

export default function RecruiterApplicationsScreen() {
  const { jobId, jobTitle } = useLocalSearchParams<{
    jobId?: string;
    jobTitle?: string;
  }>();
  const { loading: authLoading, isAuthorized } = useRequireAuth(["recruiter"]);

  const [applications, setApplications] = useState<RecruiterApplicationItem[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadApplications = useCallback(
    async (isRefresh = false) => {
      try {
        setErrorMsg(null);
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data = await fetchRecruiterApplications();
        const items = (data || []) as unknown as RecruiterApplicationItem[];
        const filtered = jobId
          ? items.filter((item) => item.jobs?.id === String(jobId))
          : items;

        setApplications(filtered);
      } catch (error) {
        setErrorMsg(getErrorMessage(error, "Unable to load applications."));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [jobId]
  );

  useFocusEffect(
    useCallback(() => {
      if (isAuthorized) {
        loadApplications();
      }
    }, [isAuthorized, loadApplications])
  );

  const changeStatus = async (id: string, status: ApplicationStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await updateApplicationStatus(id, status);

      setApplications((previous) =>
        previous.map((item) => (item.id === id ? { ...item, status } : item))
      );

      setSuccessMsg(`Application marked as ${status}.`);
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to update status."));
    }
  };

  const handleOpenResume = async (resumePath: string) => {
    setErrorMsg(null);
    try {
      const signedUrl = await getResumeSignedUrl(resumePath);
      await Linking.openURL(signedUrl);
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Unable to open applicant resume.")
      );
    }
  };

  const getStatusStyle = (status: string) => {
    if (status === "Shortlisted") return "bg-green-100 text-green-700";
    if (status === "Rejected") return "bg-red-100 text-red-700";
    return "bg-blue-100 text-blue-700";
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
      <Text className="text-2xl font-bold text-slate-900">
        {jobTitle ? `Applications: ${jobTitle}` : "Received Applications"}
      </Text>
      <Text className="text-slate-500 mt-1 mb-4">
        Review candidates, view resumes, and update status.
      </Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />
      <FeedbackBanner
        type="success"
        message={successMsg}
        onDismiss={() => setSuccessMsg(null)}
      />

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
          <View className="bg-white p-5 rounded-xl border border-slate-200 mb-4">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-lg font-bold text-slate-900">
                  {item.profiles?.full_name || "Candidate"}
                </Text>
                <Text className="text-slate-500 mt-1">
                  {item.profiles?.email || "Email unavailable"}
                </Text>
              </View>

              <Text
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusStyle(
                  item.status
                )}`}
              >
                {item.status}
              </Text>
            </View>

            {item.profiles?.headline ? (
              <Text className="text-slate-600 mt-2">
                {item.profiles.headline}
              </Text>
            ) : null}

            {item.profiles?.phone || item.profiles?.location ? (
              <Text className="text-slate-500 text-sm mt-1">
                {[item.profiles.phone, item.profiles.location]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            ) : null}

            <Text className="text-blue-600 font-semibold mt-3">
              Applied for: {item.jobs?.title}
            </Text>

            {item.cover_letter ? (
              <View className="bg-slate-50 rounded-lg p-3 mt-3">
                <Text className="text-xs font-semibold text-slate-500 mb-1">
                  Cover Letter
                </Text>
                <Text className="text-slate-700 text-sm">
                  {item.cover_letter}
                </Text>
              </View>
            ) : null}

            <View className="flex-row flex-wrap gap-2 mt-4">
              {item.profiles?.resume_path ? (
                <Pressable
                  onPress={() => handleOpenResume(item.profiles!.resume_path!)}
                  className="bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-lg"
                >
                  <Text className="text-blue-700 font-semibold">
                    View Resume
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => changeStatus(item.id, "Shortlisted")}
                className="bg-green-600 px-4 py-2.5 rounded-lg"
              >
                <Text className="text-white font-semibold">Shortlist</Text>
              </Pressable>

              <Pressable
                onPress={() => changeStatus(item.id, "Rejected")}
                className="bg-red-600 px-4 py-2.5 rounded-lg"
              >
                <Text className="text-white font-semibold">Reject</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center py-12">
            <Text className="text-lg font-bold text-slate-700">
              No applications yet
            </Text>
            <Text className="text-slate-500 mt-2 text-center">
              Applications from candidates will appear here.
            </Text>
          </View>
        }
      />
    </View>
  );
}
