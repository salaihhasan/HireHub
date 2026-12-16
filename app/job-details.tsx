import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  Pressable,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import Button from "../src/components/ui/Button";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import { fetchJobById, JobRecord } from "../src/services/jobService";
import {
  applyForJob,
  hasAppliedToJob,
} from "../src/services/applicationService";
import {
  fetchSavedJobIds,
  saveJob,
  removeSavedJobByJobId,
} from "../src/services/savedJobService";
import { useAuth } from "../src/context/AuthContext";
import { supabase } from "../src/lib/supabase";
import { getErrorMessage } from "../src/utils/getErrorMessage";

export default function JobDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, profile } = useAuth();

  const [job, setJob] = useState<JobRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const isJobSeeker = !profile || profile.role === "job_seeker";

  useEffect(() => {
    const loadDetails = async () => {
      if (!id) {
        setError("Job ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const jobData = await fetchJobById(String(id));
        setJob(jobData);

        if (user && isJobSeeker) {
          const [applied, savedIds] = await Promise.all([
            hasAppliedToJob(String(id)),
            fetchSavedJobIds(),
          ]);
          setHasApplied(applied);
          setIsSaved(savedIds.includes(String(id)));
        }
      } catch (err) {
        setError(getErrorMessage(err, "Unable to load job details."));
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [id, user, isJobSeeker]);

  const handleApply = async () => {
    if (!job) return;
    setActionError(null);
    setActionSuccess(null);

    try {
      setApplying(true);
      await applyForJob(job.id, coverLetter.trim());
      setHasApplied(true);
      setActionSuccess("Your application has been submitted!");
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to submit application."));
    } finally {
      setApplying(false);
    }
  };

  const handleToggleSave = async () => {
    if (!job) return;
    setActionError(null);
    setActionSuccess(null);

    try {
      if (isSaved) {
        await removeSavedJobByJobId(job.id);
        setIsSaved(false);
        setActionSuccess("Removed from saved jobs.");
      } else {
        await saveJob(job.id);
        setIsSaved(true);
        setActionSuccess("Added to saved jobs.");
      }
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to update saved jobs."));
    }
  };

  const handleReportJob = () => {
    if (!job || !user) {
      setActionError("Please login to report a job listing.");
      return;
    }

    Alert.alert(
      "Report Job",
      "Report this job listing as inappropriate or misleading?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Report",
          style: "destructive",
          onPress: async () => {
            setActionError(null);
            setActionSuccess(null);
            try {
              const { error: reportError } = await supabase
                .from("reports")
                .insert({
                  job_id: job.id,
                  reported_by: user.id,
                  reason: "Inappropriate or misleading listing",
                });

              if (reportError) throw reportError;

              setActionSuccess(
                "Reported. An administrator will review this listing."
              );
            } catch (err) {
              setActionError(
                getErrorMessage(err, "Unable to submit report.")
              );
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-slate-500">Loading job details...</Text>
      </View>
    );
  }

  if (error || !job) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 p-5">
        <Text className="text-red-600 text-center">
          {error || "Job not found."}
        </Text>
      </View>
    );
  }

  const isClosed = job.status !== "open";

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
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

      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-bold text-slate-900">{job.title}</Text>
          <Text className="mt-2 text-lg font-semibold text-blue-600">
            {job.company}
          </Text>
        </View>

        <View
          className={`px-3 py-1 rounded-full ${
            isClosed ? "bg-slate-200" : "bg-green-100"
          }`}
        >
          <Text
            className={`text-xs font-bold ${
              isClosed ? "text-slate-600" : "text-green-700"
            }`}
          >
            {job.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View className="my-5 rounded-2xl bg-white p-4 border border-slate-200 gap-2">
        <Text className="text-slate-700">Location: {job.location}</Text>
        <Text className="text-slate-700">Salary: {job.salary}</Text>
        <Text className="text-slate-700">Job Type: {job.type}</Text>
      </View>

      <Text className="mb-2 text-lg font-bold text-slate-900">
        Job Description
      </Text>
      <Text className="mb-5 leading-6 text-slate-600">
        {job.description || "No description provided."}
      </Text>

      <Text className="mb-2 text-lg font-bold text-slate-900">
        Requirements
      </Text>
      <Text className="mb-6 leading-6 text-slate-600">
        {job.requirements || "No specific requirements listed."}
      </Text>

      {isJobSeeker ? (
        <View className="gap-3">
          {!hasApplied && !isClosed ? (
            <View>
              <Text className="text-sm font-semibold text-slate-700 mb-2">
                Cover Letter (Optional)
              </Text>
              <TextInput
                value={coverLetter}
                onChangeText={setCoverLetter}
                placeholder="Write a brief note to the recruiter..."
                placeholderTextColor="#94A3B8"
                multiline
                textAlignVertical="top"
                className="bg-white border border-slate-300 rounded-xl p-4 min-h-24 text-slate-900 mb-2"
              />
            </View>
          ) : null}

          <Button
            title={
              isClosed
                ? "Job Closed"
                : hasApplied
                ? "Already Applied"
                : "Apply Now"
            }
            onPress={handleApply}
            loading={applying}
            disabled={isClosed || hasApplied}
            variant={isClosed || hasApplied ? "secondary" : "primary"}
          />

          <Button
            title={isSaved ? "Remove from Saved" : "Save Job"}
            onPress={handleToggleSave}
            variant="outline"
          />
        </View>
      ) : (
        <View className="rounded-xl bg-slate-100 p-4">
          <Text className="text-slate-600 text-center">
            Only job seekers can apply for jobs.
          </Text>
        </View>
      )}

      {user ? (
        <Pressable onPress={handleReportJob} className="mt-6 items-center py-2">
          <Text className="text-xs text-slate-400 underline">
            Report this job listing
          </Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
