import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Input } from "../src/components/ui/Input";
import {
  fetchMyProfile,
  updateCompanyProfile,
} from "../src/services/profileService";

export default function CompanyProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profile = await fetchMyProfile();

      setCompanyName(profile.company_name || "");
      setWebsite(profile.company_website || "");
      setDescription(profile.company_description || "");
      setLocation(profile.company_location || "");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Unable to load company profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!companyName.trim()) {
      Alert.alert("Required", "Please enter your company name.");
      return;
    }

    try {
      setSaving(true);

      await updateCompanyProfile({
        company_name: companyName.trim(),
        company_website: website.trim(),
        company_description: description.trim(),
        company_location: location.trim(),
      });

      Alert.alert("Success", "Company profile updated successfully.");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" />
        <Text className="mt-3 text-gray-500">Loading company profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50 px-5 pt-12">
      <Pressable onPress={() => router.back()} className="mb-5">
        <Text className="text-base font-semibold text-blue-600">
          ← Back
        </Text>
      </Pressable>

      <Text className="text-2xl font-bold text-gray-900">
        Company Profile
      </Text>
      <Text className="mb-6 mt-2 text-gray-500">
        Add information about your company so candidates can learn more.
      </Text>

      <View className="rounded-2xl bg-white p-4">
        <Text className="mb-2 font-semibold text-gray-800">Company Name *</Text>
        <Input
          value={companyName}
          onChangeText={setCompanyName}
          placeholder="e.g. Acme Technologies"
        />

        <Text className="mb-2 mt-4 font-semibold text-gray-800">Website</Text>
        <Input
          value={website}
          onChangeText={setWebsite}
          placeholder="https://example.com"
        />

        <Text className="mb-2 mt-4 font-semibold text-gray-800">Location</Text>
        <Input
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Noida, India"
        />

        <Text className="mb-2 mt-4 font-semibold text-gray-800">
          Company Description
        </Text>
        <Input
          value={description}
          onChangeText={setDescription}
          placeholder="Tell candidates about your company"
          multiline
        />

        <Pressable
          onPress={handleSave}
          disabled={saving}
          className="mt-6 items-center rounded-xl bg-blue-600 py-4"
        >
          <Text className="font-bold text-white">
            {saving ? "Saving..." : "Save Company Profile"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}