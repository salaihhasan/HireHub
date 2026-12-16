import { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "expo-router";

import JobCard, { Job } from "../src/components/ui/JobCard";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import { fetchJobs } from "../src/services/jobService";
import {
  applyForJob,
  fetchMyAppliedJobIds,
} from "../src/services/applicationService";
import {
  saveJob,
  fetchSavedJobIds,
  removeSavedJobByJobId,
} from "../src/services/savedJobService";
import { useAuth } from "../src/context/AuthContext";
import { getErrorMessage } from "../src/utils/getErrorMessage";

const JOB_TYPES = ["All", "Full-time", "Part-time", "Internship", "Remote"];

export default function JobsScreen() {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const canApply = !profile || profile.role === "job_seeker";

  const loadJobs = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await fetchJobs();
        setJobs((data || []) as Job[]);

        if (user && (!profile || profile.role === "job_seeker")) {
          const [applied, saved] = await Promise.all([
            fetchMyAppliedJobIds(),
            fetchSavedJobIds(),
          ]);
          setAppliedIds(applied);
          setSavedIds(saved);
        } else {
          setAppliedIds([]);
          setSavedIds([]);
        }
      } catch (err) {
        setError(getErrorMessage(err, "Unable to load jobs."));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user, profile]
  );

  useFocusEffect(
    useCallback(() => {
      loadJobs();
    }, [loadJobs])
  );

  const filteredJobs = jobs.filter((job) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query);

    const matchesType = selectedType === "All" || job.type === selectedType;

    return matchesSearch && matchesType;
  });

  const handleApply = async (job: Job) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await applyForJob(job.id);
      setAppliedIds((prev) => (prev.includes(job.id) ? prev : [...prev, job.id]));
      setActionSuccess(`Applied for "${job.title}" successfully.`);
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to apply for this job."));
    }
  };

  const handleToggleSave = async (job: Job) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      if (savedIds.includes(job.id)) {
        await removeSavedJobByJobId(job.id);
        setSavedIds((prev) => prev.filter((id) => id !== job.id));
      } else {
        await saveJob(job.id);
        setSavedIds((prev) => [...prev, job.id]);
        setActionSuccess(`"${job.title}" saved.`);
      }
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to update saved jobs."));
    }
  };

  return (
    <View className="flex-1 bg-slate-50 px-5 pt-5">
      <Text className="text-2xl font-bold text-slate-900">Explore Jobs</Text>

      <Text className="text-slate-500 mt-2 mb-4">
        Find opportunities that match your career goals.
      </Text>

      <FeedbackBanner
        type="error"
        message={actionError}
        onDismiss={() => setActionError(null)}
      />
      <FeedbackBanner
        type="success"
        message={actionSuccess}
        onDismiss={() => setActionSuccess(null)}
      />

      <TextInput
        placeholder="Search jobs, companies, locations..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor="#94A3B8"
        className="bg-white border border-slate-200 rounded-xl px-4 py-4 mb-4 text-slate-900"
      />

      <FlatList
        data={JOB_TYPES}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item}
        className="max-h-12 mb-4"
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedType(item)}
            className={`mr-2 px-4 py-2 rounded-full ${
              selectedType === item ? "bg-blue-600" : "bg-slate-200"
            }`}
          >
            <Text
              className={
                selectedType === item
                  ? "text-white font-semibold"
                  : "text-slate-700"
              }
            >
              {item}
            </Text>
          </Pressable>
        )}
      />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
          <Text className="text-slate-500 mt-3">Loading jobs...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-red-600 text-center mb-4">{error}</Text>

          <Pressable
            onPress={() => loadJobs()}
            className="bg-blue-600 px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredJobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <JobCard
              job={item}
              onApply={handleApply}
              onSave={handleToggleSave}
              isApplied={appliedIds.includes(item.id)}
              isSaved={savedIds.includes(item.id)}
              canApply={canApply}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadJobs(true)}
              tintColor="#2563EB"
            />
          }
          ListHeaderComponent={
            <Text className="text-slate-500 mb-3">
              {filteredJobs.length} jobs found
            </Text>
          }
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-lg font-bold text-slate-700">
                No jobs found
              </Text>
              <Text className="text-slate-500 mt-2 text-center">
                Try another search or change your filters.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
