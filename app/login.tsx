import { useEffect, useState } from "react";
import {
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Link, router } from "expo-router";

import Input from "../src/components/ui/Input";
import FeedbackBanner from "../src/components/ui/FeedbackBanner";
import {
  loginUser,
  getUserProfile,
  getDashboardRoute,
} from "../src/services/authService";
import { useAuth } from "../src/context/AuthContext";
import { getErrorMessage } from "../src/utils/getErrorMessage";

export default function LoginScreen() {
  const { user, profile, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user && profile) {
      router.replace(getDashboardRoute(profile.role));
    }
  }, [authLoading, user, profile]);

  const handleLogin = async () => {
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      const { user: loggedInUser } = await loginUser(email, password);

      if (!loggedInUser) {
        throw new Error("User not found after login.");
      }

      const userProfile = await getUserProfile(loggedInUser.id);
      router.replace(getDashboardRoute(userProfile.role));
    } catch (error: unknown) {
      setErrorMsg(
        getErrorMessage(error, "Unable to login. Please check your credentials.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Welcome back</Text>

      <Text style={styles.subtitle}>Login to continue to HireHub</Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      <Input
        label="Email Address"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      <Input
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        style={[styles.button, loading && styles.disabledButton]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </Pressable>

      <Link href="/register" style={styles.link}>
        Don't have an account? Register
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 24,
  },
  subtitle: {
    color: "#64748B",
    fontSize: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    color: "#2563EB",
    textAlign: "center",
    marginTop: 24,
  },
});
