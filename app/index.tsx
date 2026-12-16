import { useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../src/components/ui/Button";
import { useAuth } from "../src/context/AuthContext";
import { getDashboardRoute } from "../src/services/authService";

export default function WelcomeScreen() {
  const router = useRouter();
  const { user, profile, loading, profileError, refreshProfile, signOut } =
    useAuth();

  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(getDashboardRoute(profile.role));
    }
  }, [loading, user, profile, router]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text className="text-3xl font-bold text-blue-600 mb-4">HireHub</Text>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="text-slate-500 mt-3">Restoring your session...</Text>
      </SafeAreaView>
    );
  }

  if (user && !profile) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text className="text-3xl font-bold text-blue-600 mb-3">HireHub</Text>
        <Text className="text-slate-700 font-semibold text-center mb-2">
          Unable to restore your profile
        </Text>
        <Text className="text-slate-500 text-center mb-6">
          {profileError || "Please retry or sign in again."}
        </Text>
        <View className="w-full gap-3">
          <Button title="Retry" onPress={refreshProfile} variant="primary" />
          <Button title="Sign Out" onPress={signOut} variant="outline" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text className="text-3xl font-bold text-blue-600">HireHub</Text>
        <Text className="mt-4 text-2xl font-bold text-slate-900">
          Your next opportunity starts here.
        </Text>

        <Text style={styles.description}>
          Discover jobs, connect with recruiters, and build your career.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          title="Get Started"
          onPress={() => router.push("/register")}
          variant="primary"
          size="large"
        />

        <Button
          title="Login"
          onPress={() => router.push("/login")}
          variant="outline"
          size="large"
        />

        <Button
          title="Explore Jobs"
          onPress={() => router.push("/jobs")}
          variant="secondary"
          size="large"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  description: {
    fontSize: 16,
    color: "#64748B",
    lineHeight: 24,
    marginTop: 16,
  },
  actions: {
    gap: 12,
    paddingBottom: 16,
  },
});
