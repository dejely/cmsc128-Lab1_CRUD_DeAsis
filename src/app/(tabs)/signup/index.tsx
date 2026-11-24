import { useAuth } from "@/auth/AuthContext";
import { ThemedView } from "@/components/themed-view";
import { styles } from "@/styles/home.styles";
import { Link, Redirect, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

export default function Signup() {
  const router = useRouter();
  const { user, loading, registerAccount } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  if (loading) {
    return <ActivityIndicator accessibilityLabel="Restoring session" />;
  }

  if (user) {
    return <Redirect href="/" />;
  }
  const handleSignup = async () => {
    if (submitting) return;
    const trimmedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedUsername || !normalizedEmail || !password) {
      setError("Enter a username, email, and password.");
      return;
    }

    setSubmitting(true);
    try {
      setError("");
      await registerAccount(trimmedUsername, normalizedEmail, password);
      setUsername("");
      setPassword("");
      setEmail("");
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.taskWrapper, styles.taskFields, styles.accountForm]}>
        <Text accessibilityRole="header" style={styles.title}>Sign Up</Text>

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Username"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Password (8+ characters)"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="Password (8+ characters)"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Email"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Pressable
          style={[styles.button, (submitting) && styles.disabled]}
          accessibilityRole="button"
          accessibilityState={{ busy: submitting, disabled: submitting }}
          disabled={submitting}
          onPress={handleSignup}
        >
          <Text style={styles.buttonText}>{submitting ? "Creating account…" : "Sign Up"}</Text>
        </Pressable>

        <Link href="/(tabs)/login" asChild>
          <Pressable style={styles.accountLoginButton}>
            <Text style={styles.accountLoginButtonText}>
              Already have an account? Log in
            </Text>
          </Pressable>
        </Link>
      </View>
    </ThemedView>
  );
}
