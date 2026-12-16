import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";

import Input from "../src/components/ui/Input";
import { registerUser, UserRole } from "../src/services/authService";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("job_seeker");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 6 characters.",
      );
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
        Alert.alert(
          "Verify Your Email",
          "Your account has been created. Please check your email and verify your account before logging in.",
          [
            {
              text: "Go to Login",
              onPress: () => router.replace("/login"),
            },
          ],
        );
      } else {
        Alert.alert("Success", "Your account has been created!");

        router.replace(
          role === "recruiter" ? "/recruiter-dashboard" : "/seeker-dashboard",
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      Alert.alert("Registration Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join HireHub</Text>

      <Text style={styles.subtitle}>Create your account to get started.</Text>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#F8FAFC",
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
    marginBottom: 24,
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
});
