import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>HireHub</Text>

        <Text style={styles.title}>
          Your next opportunity starts here.
        </Text>

        <Text style={styles.description}>
          Discover jobs, connect with recruiters,
          and build your career.
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/register")}
        >
          <Text style={styles.primaryText}>
            Get Started
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.secondaryText}>
            Login
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 24,
  },

  content: {
    flex: 1,
    justifyContent: "center",
  },

  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563EB",
    marginBottom: 32,
  },

  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#0F172A",
    lineHeight: 44,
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

  primaryButton: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  primaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  secondaryText: {
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "600",
  },
});