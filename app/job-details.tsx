import { View, Text, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import Button from "../src/components/ui/Button";
import { applyForJob } from "../src/services/applicationService";

export default function JobDetailsScreen() {
  const { id, title, company, location, salary, type } = useLocalSearchParams<{
    id: string;
    title: string;
    company: string;
    location: string;
    salary: string;
    type: string;
  }>();

  const handleApply = async () => {
    if (!id) {
      Alert.alert("Error", "Job ID is missing.");
      return;
    }

    try {
      await applyForJob(String(id));

      Alert.alert("Success", "Your application has been submitted!");
    } catch (error) {
      Alert.alert(
        "Application Failed",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 p-5">
      <Text className="text-2xl font-bold text-gray-900">{title}</Text>

      <Text className="mt-2 text-lg text-blue-600">{company}</Text>

      <View className="my-5 rounded-xl bg-white p-4">
        <Text className="mb-2 text-gray-600">Location: {location}</Text>
        <Text className="mb-2 text-gray-600">Salary: {salary}</Text>
        <Text className="text-gray-600">Job Type: {type}</Text>
      </View>

      <Text className="mb-3 text-xl font-bold">Job Description</Text>
      <Text className="mb-5 leading-6 text-gray-600">
        We are looking for motivated candidates who are passionate about
        technology and problem solving. The selected candidate will work with
        our team on real-world projects.
      </Text>

      <Text className="mb-3 text-xl font-bold">Requirements</Text>
      <Text className="mb-8 leading-7 text-gray-600">
        • Good communication skills{"\n"}• Knowledge of relevant technologies
        {"\n"}• Problem-solving ability{"\n"}• Willingness to learn
      </Text>

      <Button title="Apply Now" onPress={handleApply} />
    </ScrollView>
  );
}
