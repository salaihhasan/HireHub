import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Input from "../src/components/ui/Input";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import {
  fetchMyProfile,
  updateCompanyProfile,
} from "../src/services/profileService";
import { useRequireAuth } from "../src/hooks/useRequireAuth";
import { useAuth } from "../src/context/AuthContext";
import { getErrorMessage } from "../src/utils/getErrorMessage";

export default function CompanyProfileScreen() {
  const { loading: authLoading, isAuthorized } = useRequireAuth(["recruiter"]);
  const { refreshProfile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthorized) return;

    const loadProfile = async () => {
      try {
        setErrorMsg(null);
        const profile = await fetchMyProfile();

        setCompanyName(profile.company_name || "");
        setWebsite(profile.company_website || "");
        setDescription(profile.company_description || "");
        setLocation(profile.company_location || "");
      } catch (error) {
        setErrorMsg(
          getErrorMessage(error, "Unable to load company profile.")
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isAuthorized]);

  const handleSave = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!companyName.trim()) {
      setErrorMsg("Please enter your company name.");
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

      await refreshProfile();
      setSuccessMsg("Company profile updated successfully.");
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Unable to update company profile.")
      );
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-slate-500">Loading company profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-2xl font-bold text-slate-900">
        Company Profile
      </Text>
      <Text className="mb-5 mt-2 text-slate-500">
        Add information about your company so candidates can learn more.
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

      <View className="rounded-2xl bg-white p-4 border border-slate-200">
        <Input
          label="Company Name *"
          value={companyName}
          onChangeText={setCompanyName}
          placeholder="e.g. Acme Technologies"
        />

        <Input
          label="Website"
          value={website}
          onChangeText={setWebsite}
          placeholder="https://example.com"
          keyboardType="url"
        />

        <Input
          label="Location"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Noida, India"
        />

        <Input
          label="Company Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Tell candidates about your company"
          multiline
        />

        <Pressable
          onPress={handleSave}
          disabled={saving}
          className={`mt-4 items-center rounded-xl bg-blue-600 py-4 ${
            saving ? "opacity-60" : ""
          }`}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="font-bold text-white">Save Company Profile</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}
