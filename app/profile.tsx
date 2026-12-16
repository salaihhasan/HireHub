import { uploadResume } from "../src/services/resumeService";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import Input from "../src/components/ui/Input";
import {
  fetchMyProfile,
  updateMyProfile,
} from "../src/services/profileService";

export default function ProfileScreen() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await fetchMyProfile();

        setFullName(profile.full_name || "");
        setPhone(profile.phone || "");
        setHeadline(profile.headline || "");
        setLocation(profile.location || "");
        setEmail(profile.email || "");
        setRole(profile.role || "");
      } catch (error) {
        Alert.alert(
          "Profile Error",
          error instanceof Error ? error.message : "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert("Validation", "Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);

      await updateMyProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        headline: headline.trim(),
        location: location.trim(),
      });

      Alert.alert("Success", "Profile updated successfully.");
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error ? error.message : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-50 p-5"
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-2xl font-bold text-slate-900 mb-2">
        My Profile
      </Text>

      <Text className="text-slate-500 mb-6">
        Manage your HireHub account details.
      </Text>

      <Input
        label="Full Name"
        placeholder="Your name"
        value={fullName}
        onChangeText={setFullName}
      />

      <Input
        label="Email"
        placeholder="Enter your email"
        value={email}
        onChangeText={() => {}}
        disabled
      />

      <Input
        label="Account Type"
        placeholder="Account type"
        value={role === "job_seeker" ? "Job Seeker" : "Recruiter"}
        onChangeText={() => {}}
        disabled
      />

      <Input
        label="Phone"
        placeholder="Enter phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <Input
        label="Professional Headline"
        placeholder="e.g. Frontend Developer"
        value={headline}
        onChangeText={setHeadline}
      />

      <Input
        label="Location"
        placeholder="e.g. Noida, India"
        value={location}
        onChangeText={setLocation}
      />

      <Pressable
        onPress={handleSave}
        disabled={saving}
        className="bg-blue-600 rounded-xl p-4 items-center mt-4 mb-10"
      >
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white font-bold">Save Profile</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
