import { ThemedView } from "@/components/themed-view";
import { confirmPasswordReset } from "@/services/api";
import { styles } from "@/styles/home.styles";
import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

export default function ResetPassword() {
  const params = useLocalSearchParams<{ token?: string }>();
  const token = typeof params.token === "string" ? params.token : "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const handleReset = async () => {
    if (submitting || message) return;
    if (!token) {
      setError("The reset link is missing its token.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      setError("");
      const response = await confirmPasswordReset(token, password);
      setMessage(response.message);
      setPassword("");
      setConfirmPassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Password reset failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.taskWrapper, styles.taskFields, styles.accountForm]}>
        <Text accessibilityRole="header" style={styles.title}>Choose a New Password</Text>

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="New password"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="New password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Confirm new password"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="Confirm new password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        {message ? (
          <Text accessibilityLiveRegion="polite" style={styles.success}>{message}</Text>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Pressable
          style={[styles.button, (submitting || !!message) && styles.disabled]}
          accessibilityRole="button"
          accessibilityState={{ busy: submitting, disabled: submitting || !!message }}
          disabled={submitting || !!message}
          onPress={handleReset}
        >
          <Text style={styles.buttonText}>{submitting ? "Resetting…" : "Reset Password"}</Text>
        </Pressable>

        <Link href="/login" asChild>
          <Pressable style={styles.accountLoginButton}>
            <Text style={styles.accountLoginButtonText}>Back to Login</Text>
          </Pressable>
        </Link>
      </View>
    </ThemedView>
  );
}
