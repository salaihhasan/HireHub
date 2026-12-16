import { useState } from "react";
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
  registerUser,
  RegisterableRole,
  getDashboardRoute,
} from "../src/services/authService";
import { getErrorMessage } from "../src/utils/getErrorMessage";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegisterableRole>("job_seeker");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleRegister = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setErrorMsg("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const { user, session } = await registerUser({
        fullName,
        email,
        password,
        role,
      });

      if (!user) {
        throw new Error("Account could not be created.");
      }

      if (!session) {
        setInfoMsg(
          "Account created! Please check your email and verify your account before logging in."
        );
      } else {
        router.replace(getDashboardRoute(role));
      }
    } catch (error) {
      setErrorMsg(
        getErrorMessage(error, "Registration failed. Please try again.")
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
      <Text style={styles.title}>Join HireHub</Text>

      <Text style={styles.subtitle}>Create your account to get started.</Text>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />
      <FeedbackBanner
        type="info"
        message={infoMsg}
        onDismiss={() => setInfoMsg(null)}
      />

      <Input
        label="Full Name"
        placeholder="Enter your full name"
        value={fullName}
        onChangeText={setFullName}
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
        placeholder="Create a password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Text style={styles.sectionTitle}>Choose your account type</Text>

      <Pressable
        style={[styles.card, role === "job_seeker" && styles.selectedCard]}
        onPress={() => setRole("job_seeker")}
      >
        <Text style={styles.cardTitle}>Job Seeker</Text>
        <Text style={styles.cardDescription}>
          Find jobs and build your career.
        </Text>
      </Pressable>

      <Pressable
        style={[styles.card, role === "recruiter" && styles.selectedCard]}
        onPress={() => setRole("recruiter")}
      >
        <Text style={styles.cardTitle}>Recruiter</Text>
        <Text style={styles.cardDescription}>
          Find and hire talented candidates.
        </Text>
      </Pressable>

      <Pressable
        style={[styles.button, loading && styles.disabledButton]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Create Account</Text>
        )}
      </Pressable>

      <Link href="/login" style={styles.link}>
        Already have an account? Login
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
    fontSize: 16,
    color: "#64748B",
    marginTop: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
    marginTop: 12,
    marginBottom: 12,
  },
  card: {
    padding: 20,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 12,
  },
  selectedCard: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0F172A",
  },
  cardDescription: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 6,
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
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
    marginTop: 20,
  },
});
