import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";

type Role = "job_seeker" | "recruiter";

export default function RegisterScreen() {
  const [role, setRole] = useState<Role>("job_seeker");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join HireHub</Text>

      <Text style={styles.subtitle}>
        Choose how you want to use HireHub.
      </Text>

      <Pressable
        style={[
          styles.card,
          role === "job_seeker" && styles.selectedCard,
        ]}
        onPress={() => setRole("job_seeker")}
      >
        <Text style={styles.cardTitle}>Job Seeker</Text>

        <Text style={styles.cardDescription}>
          Find jobs and build your career.
        </Text>
      </Pressable>

      <Pressable
        style={[
          styles.card,
          role === "recruiter" && styles.selectedCard,
        ]}
        onPress={() => setRole("recruiter")}
      >
        <Text style={styles.cardTitle}>Recruiter</Text>

        <Text style={styles.cardDescription}>
          Find and hire talented candidates.
        </Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() =>
          Alert.alert("Selected Role", role)
        }
      >
        <Text style={styles.buttonText}>Continue</Text>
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
    marginBottom: 32,
  },

  card: {
    padding: 20,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 16,
  },

  selectedCard: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#0F172A",
  },

  cardDescription: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
  },

  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});