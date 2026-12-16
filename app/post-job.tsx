
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";

import Input from "../src/components/ui/Input";
import { supabase } from "../src/lib/supabase";
import { createJob } from "../src/services/jobService";

export default function PostJobScreen() {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [type, setType] = useState("Full-time");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(false);

  const jobTypes = [
    "Full-time",
    "Part-time",
    "Internship",
    "Remote",
  ];

  const handlePostJob = async () => {
    if (
      !title.trim() ||
      !company.trim() ||
      !location.trim() ||
      !salary.trim() ||
      !description.trim()
    ) {
      Alert.alert("Missing Details", "Please fill all required fields.");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.getUser();

      if (error) throw error;

      if (!data.user) {
        throw new Error("Please login before posting a job.");
      }

      await createJob(
        {
          title: title.trim(),
          company: company.trim(),
          location: location.trim(),
          salary: salary.trim(),
          type,
          description: description.trim(),
          requirements: requirements.trim(),
        },
        data.user.id
      );

      Alert.alert("Success", "Your job has been published!", [
        {
          text: "OK",
          onPress: () => router.replace("/recruiter-dashboard"),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Unable to Post Job",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-2xl font-bold text-slate-900 mb-2">
        Post a New Job
      </Text>

      <Text className="text-slate-500 mb-6">
        Share an opportunity with talented candidates.
      </Text>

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

      <Text style={styles.label}>Job Type *</Text>

      <View className="flex-row flex-wrap gap-2 mb-5">
        {jobTypes.map((item) => (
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
                type === item
                  ? "text-white font-semibold"
                  : "text-slate-700"
              }
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Job Description *</Text>

      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Describe the job role and responsibilities..."
        multiline
        textAlignVertical="top"
        className="bg-white border border-slate-300 rounded-xl p-4 mb-5 min-h-32 text-slate-900"
      />

      <Text style={styles.label}>Requirements</Text>

      <TextInput
        value={requirements}
        onChangeText={setRequirements}
        placeholder="Skills, qualifications and experience..."
        multiline
        textAlignVertical="top"
        className="bg-white border border-slate-300 rounded-xl p-4 mb-6 min-h-28 text-slate-900"
      />

      <Pressable
        onPress={handlePostJob}
        disabled={loading}
        className={`bg-blue-600 rounded-xl p-4 items-center ${
          loading ? "opacity-60" : ""
        }`}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text className="text-white font-bold text-base">
            Publish Job
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 8,
  },
});
