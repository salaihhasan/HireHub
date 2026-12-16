import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { useAuth } from "../src/context/AuthContext";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import { getErrorMessage } from "../src/utils/getErrorMessage";
import {
  fetchAllJobsForAdmin,
  fetchAllProfiles,
  fetchJobReports,
  adminUpdateJobStatus,
  resolveJobReport,
  JobReportItem,
} from "../src/services/adminService";
import { UserProfile } from "../src/services/authService";
import { JobRecord } from "../src/services/jobService";

type AdminTab = "jobs" | "users" | "reports";

export default function AdminDashboardScreen() {
  const { profile, loading: authLoading, isAuthorized } =
    useRequireAuth(["admin"]);
  const { signOut } = useAuth();

  const [tab, setTab] = useState<AdminTab>("jobs");
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [reports, setReports] = useState<JobReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    try {
      setErrorMsg(null);
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [jobsData, usersData, reportsData] = await Promise.all([
        fetchAllJobsForAdmin(),
        fetchAllProfiles(),
        fetchJobReports(),
      ]);

      setJobs(jobsData);
      setUsers(usersData);
      setReports(reportsData);
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to load admin data."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAuthorized) {
        loadData();
      }
    }, [isAuthorized, loadData])
  );

  const handleToggleJobStatus = async (job: JobRecord) => {
    const nextStatus = job.status === "open" ? "closed" : "open";
    setErrorMsg(null);
    try {
      await adminUpdateJobStatus(job.id, nextStatus);
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, status: nextStatus } : j))
      );
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to update job status."));
    }
  };

  const handleResolveReport = async (reportId: string) => {
    setErrorMsg(null);
    try {
      await resolveJobReport(reportId);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: "resolved" } : r))
      );
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to resolve report."));
    }
  };

  if (authLoading || !isAuthorized || loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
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
          onRefresh={() => loadData(true)}
          tintColor="#2563EB"
        />
      }
    >
      <Text className="text-2xl font-bold text-slate-900">
        Admin Dashboard
      </Text>
      <Text className="text-slate-500 mt-1 mb-4">
        Signed in as {profile?.full_name || "Administrator"}
      </Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      <View className="flex-row gap-2 mb-5">
        {(
          [
            { key: "jobs", label: `Jobs (${jobs.length})` },
            { key: "users", label: `Users (${users.length})` },
            { key: "reports", label: `Reports (${reports.length})` },
          ] as const
        ).map((item) => (
          <Pressable
            key={item.key}
            onPress={() => setTab(item.key)}
            className={`px-4 py-2.5 rounded-full ${
              tab === item.key ? "bg-blue-600" : "bg-slate-200"
            }`}
          >
            <Text
              className={
                tab === item.key
                  ? "text-white font-semibold text-sm"
                  : "text-slate-700 text-sm"
              }
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === "jobs" ? (
        jobs.length === 0 ? (
          <Text className="text-slate-500 text-center py-8">No jobs found.</Text>
        ) : (
          jobs.map((job) => (
            <View
              key={job.id}
              className="bg-white border border-slate-200 rounded-xl p-4 mb-3"
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-2">
                  <Text className="font-bold text-slate-900">{job.title}</Text>
                  <Text className="text-slate-500 text-sm mt-1">
                    {job.company} · {job.location}
                  </Text>
                </View>
                <Text
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    job.status === "open"
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {job.status.toUpperCase()}
                </Text>
              </View>

              <Pressable
                onPress={() => handleToggleJobStatus(job)}
                className="mt-3 self-start bg-blue-50 px-3 py-2 rounded-lg"
              >
                <Text className="text-blue-700 font-semibold text-sm">
                  {job.status === "open" ? "Close Listing" : "Reopen Listing"}
                </Text>
              </Pressable>
            </View>
          ))
        )
      ) : null}

      {tab === "users" ? (
        users.length === 0 ? (
          <Text className="text-slate-500 text-center py-8">
            No users found.
          </Text>
        ) : (
          users.map((u) => (
            <View
              key={u.id}
              className="bg-white border border-slate-200 rounded-xl p-4 mb-3 flex-row justify-between items-center"
            >
              <View className="flex-1 pr-2">
                <Text className="font-bold text-slate-900">
                  {u.full_name || "Unnamed User"}
                </Text>
                <Text className="text-slate-500 text-sm mt-0.5">
                  {u.email}
                </Text>
              </View>
              <Text className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1 rounded-full">
                {u.role}
              </Text>
            </View>
          ))
        )
      ) : null}

      {tab === "reports" ? (
        reports.length === 0 ? (
          <Text className="text-slate-500 text-center py-8">
            No reported jobs.
          </Text>
        ) : (
          reports.map((report) => (
            <View
              key={report.id}
              className="bg-white border border-slate-200 rounded-xl p-4 mb-3"
            >
              <Text className="font-bold text-slate-900">
                {report.jobs?.title || "Job Listing"}
              </Text>
              <Text className="text-slate-500 text-sm mt-1">
                Reason: {report.reason}
              </Text>
              <Text className="text-xs text-slate-400 mt-1">
                Status: {report.status}
              </Text>

              {report.status === "open" ? (
                <Pressable
                  onPress={() => handleResolveReport(report.id)}
                  className="mt-3 self-start bg-green-50 px-3 py-2 rounded-lg"
                >
                  <Text className="text-green-700 font-semibold text-sm">
                    Mark Resolved
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ))
        )
      ) : null}

      <Pressable
        onPress={signOut}
        className="border border-red-200 bg-red-50 rounded-xl p-4 items-center mt-6"
      >
        <Text className="text-red-600 font-semibold">Logout</Text>
      </Pressable>
    </ScrollView>
  );
}
