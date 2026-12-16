import { applyForJob } from "../src/services/applicationService";
import { useEffect, useState } from "react";
import { saveJob } from "../src/services/savedJobService";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";

import JobCard, { Job } from "../src/components/ui/JobCard";
import { fetchJobs } from "../src/services/jobService";

const JOB_TYPES = ["All", "Full-time", "Part-time", "Internship", "Remote"];

export default function JobsScreen() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadJobs = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await fetchJobs();
      setJobs(data as Job[]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load jobs.";

      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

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
    try {
      await applyForJob(job.id);

      Alert.alert("Success", `Applied for ${job.title} successfully!`);
    } catch (error) {
      Alert.alert(
        "Application Failed",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  const handleSave = async (job: Job) => {
    try {
      await saveJob(job.id);
      Alert.alert("Saved", `${job.title} added to saved jobs.`);
    } catch (error) {
      Alert.alert(
        "Unable to Save",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  return (
    <View className="flex-1 bg-slate-50 px-5 pt-5">
      <Text className="text-2xl font-bold text-slate-900">Explore Jobs</Text>

      <Text className="text-slate-500 mt-2 mb-5">
        Find opportunities that match your career goals.
      </Text>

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
        <View className="flex-1 items-center justify-center">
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
            <JobCard job={item} onApply={handleApply} onSave={handleSave} />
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
