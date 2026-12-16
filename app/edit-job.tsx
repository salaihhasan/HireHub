import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import Input from "../src/components/ui/Input";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import { fetchJobById, updateJob } from "../src/services/jobService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { getErrorMessage } from "../src/utils/getErrorMessage";

const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Remote"];

export default function EditJobScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { loading: authLoading, isAuthorized } = useRequireAuth(["recruiter"]);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [type, setType] = useState("Full-time");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthorized || !id) return;

    const loadJob = async () => {
      try {
        setErrorMsg(null);
        const job = await fetchJobById(String(id));
        setTitle(job.title);
        setCompany(job.company);
        setLocation(job.location);
        setSalary(job.salary);
        setType(job.type);
        setDescription(job.description || "");
        setRequirements(job.requirements || "");
      } catch (error) {
        setErrorMsg(getErrorMessage(error, "Unable to load job."));
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [isAuthorized, id]);

  const handleSave = async () => {
    if (!id) return;
    setErrorMsg(null);

    if (
      !title.trim() ||
      !company.trim() ||
      !location.trim() ||
      !salary.trim() ||
      !description.trim()
    ) {
      setErrorMsg("Please fill all required fields marked with *.");
      return;
    }

    try {
      setSaving(true);

      await updateJob(String(id), {
        title: title.trim(),
        company: company.trim(),
        location: location.trim(),
        salary: salary.trim(),
        type,
        description: description.trim(),
        requirements: requirements.trim(),
      });

      router.back();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to update job."));
    } finally {
      setSaving(false);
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
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-2xl font-bold text-slate-900 mb-2">Edit Job</Text>
      <Text className="text-slate-500 mb-5">
        Update the details of your job listing.
      </Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      <Input
        label="Job Title *"
        placeholder="e.g. React Native Developer"
        value={title}
        onChangeText={setTitle}
      />

      <Input
        label="Company Name *"
        placeholder="Enter company name"
        value={company}
        onChangeText={setCompany}
      />

      <Input
        label="Location *"
        placeholder="e.g. Noida / Remote"
        value={location}
        onChangeText={setLocation}
      />

      <Input
        label="Salary *"
        placeholder="e.g. ₹5-8 LPA"
        value={salary}
        onChangeText={setSalary}
      />

      <Text className="text-sm font-semibold text-slate-800 mb-2">
        Job Type *
      </Text>
      <View className="flex-row flex-wrap gap-2 mb-5">
        {JOB_TYPES.map((item) => (
          <Pressable
            key={item}
            onPress={() => setType(item)}
            className={`px-4 py-3 rounded-xl border ${
              type === item
                ? "bg-blue-600 border-blue-600"
                : "bg-white border-slate-300"
            }`}
          >
            <Text
              className={
                type === item ? "text-white font-semibold" : "text-slate-700"
              }
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="text-sm font-semibold text-slate-800 mb-2">
        Job Description *
      </Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Describe the job role and responsibilities..."
        multiline
        textAlignVertical="top"
        className="bg-white border border-slate-300 rounded-xl p-4 mb-5 min-h-32 text-slate-900"
      />

      <Text className="text-sm font-semibold text-slate-800 mb-2">
        Requirements
      </Text>
      <TextInput
        value={requirements}
        onChangeText={setRequirements}
        placeholder="Skills, qualifications and experience..."
        multiline
        textAlignVertical="top"
        className="bg-white border border-slate-300 rounded-xl p-4 mb-6 min-h-28 text-slate-900"
      />

      <Pressable
        onPress={handleSave}
        disabled={saving}
        className={`bg-blue-600 rounded-xl p-4 items-center ${
          saving ? "opacity-60" : ""
        }`}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text className="text-white font-bold text-base">Save Changes</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
