import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Linking,
} from "react-native";

import Input from "../src/components/ui/Input";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import {
  fetchMyProfile,
  updateMyProfile,
} from "../src/services/profileService";
import {
  uploadResume,
  getResumeDisplayName,
  getResumeSignedUrl,
} from "../src/services/resumeService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { useAuth } from "../src/context/AuthContext";
import { getErrorMessage } from "../src/utils/getErrorMessage";

export default function ProfileScreen() {
  const { loading: authLoading, isAuthorized } = useRequireAuth();
  const { refreshProfile, signOut } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [resumePath, setResumePath] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthorized) return;

    const loadProfile = async () => {
      try {
        setErrorMsg(null);
        const profile = await fetchMyProfile();

        setFullName(profile.full_name || "");
        setPhone(profile.phone || "");
        setHeadline(profile.headline || "");
        setLocation(profile.location || "");
        setEmail(profile.email || "");
        setRole(profile.role || "");
        setResumePath(profile.resume_path || null);
      } catch (error) {
        setErrorMsg(getErrorMessage(error, "Unable to load profile."));
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isAuthorized]);

  const handleSave = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName.trim()) {
      setErrorMsg("Full name cannot be empty.");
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

      await refreshProfile();
      setSuccessMsg("Profile updated successfully.");
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to update profile."));
    } finally {
      setSaving(false);
    }
  };

  const handleUploadResume = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setUploadingResume(true);
      const result = await uploadResume(resumePath);

      if (!result) return;

      setResumePath(result.filePath);
      await refreshProfile();
      setSuccessMsg(`Resume "${result.fileName}" uploaded.`);
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to upload resume."));
    } finally {
      setUploadingResume(false);
    }
  };

  const handleViewResume = async () => {
    if (!resumePath) return;
    setErrorMsg(null);

    try {
      const signedUrl = await getResumeSignedUrl(resumePath);
      await Linking.openURL(signedUrl);
    } catch (error) {
      setErrorMsg(getErrorMessage(error, "Unable to open resume."));
    }
  };

  if (authLoading || loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const roleLabel =
    role === "job_seeker"
      ? "Job Seeker"
      : role === "admin"
      ? "Administrator"
      : "Recruiter";

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-2xl font-bold text-slate-900 mb-2">
        My Profile
      </Text>

      <Text className="text-slate-500 mb-5">
        Manage your HireHub account details.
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
        value={roleLabel}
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

      {role === "job_seeker" ? (
        <View className="bg-white border border-slate-200 rounded-xl p-4 mt-2 mb-4">
          <Text className="text-sm font-semibold text-slate-800 mb-1">
            Resume (PDF, max 5 MB)
          </Text>
          <Text className="text-sm text-slate-500 mb-3">
            {resumePath
              ? `Current: ${getResumeDisplayName(resumePath)}`
              : "No resume uploaded yet."}
          </Text>

          <View className="flex-row flex-wrap gap-2">
            <Pressable
              onPress={handleUploadResume}
              disabled={uploadingResume}
              className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-xl"
            >
              {uploadingResume ? (
                <ActivityIndicator size="small" color="#2563EB" />
              ) : (
                <Text className="text-blue-600 font-semibold">
                  {resumePath ? "Replace Resume" : "Upload Resume"}
                </Text>
              )}
            </Pressable>

            {resumePath ? (
              <Pressable
                onPress={handleViewResume}
                className="bg-slate-100 px-4 py-3 rounded-xl"
              >
                <Text className="text-slate-700 font-semibold">
                  View Resume
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      <Pressable
        onPress={handleSave}
        disabled={saving}
        className="bg-blue-600 rounded-xl p-4 items-center mt-2"
      >
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white font-bold">Save Profile</Text>
        )}
      </Pressable>

      <Pressable
        onPress={signOut}
        className="border border-red-200 bg-red-50 rounded-xl p-4 items-center mt-4"
      >
        <Text className="text-red-600 font-semibold">Logout</Text>
      </Pressable>
    </ScrollView>
  );
}
