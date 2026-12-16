import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Link, router } from "expo-router";

import Input from "../src/components/ui/Input";
import { loginUser, getUserProfile } from "../src/services/authService";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }

    try {
      setLoading(true);

      console.log("1. Attempting Supabase login...");

      const { user } = await loginUser(email, password);

      console.log("2. Login successful:", user?.id);

      if (!user) {
        throw new Error("User not found after login.");
      }

      console.log("3. Fetching user profile...");

      const profile = await getUserProfile(user.id);

      console.log("4. Profile fetched:", profile);

      Alert.alert("Welcome back!", "Login successful.");

      if (profile.role === "recruiter") {
        router.replace("/recruiter-dashboard");
      } else {
        router.replace("/seeker-dashboard");
      }
    } catch (error: any) {
      console.log("LOGIN ERROR:", error);
      console.log("ERROR MESSAGE:", error?.message);
      console.log("ERROR CODE:", error?.code);

      Alert.alert(
        "Login Failed",
        error?.message || JSON.stringify(error) || "Unknown error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>

      <Text style={styles.subtitle}>Login to continue to HireHub</Text>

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
    color: "#64748B",
    fontSize: 16,
    marginTop: 8,
    marginBottom: 32,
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
