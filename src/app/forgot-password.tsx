import { ThemedView } from "@/components/themed-view";
import { requestPasswordReset } from "@/services/api";
import { styles } from "@/styles/home.styles";
import { Link } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const handleRequest = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      setError("");
      setMessage("");
      await requestPasswordReset(email.trim().toLowerCase());
      setMessage(
        "If that email is registered, a password reset link has been sent.",
      );
      setEmail("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to request a reset.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.taskWrapper, styles.taskFields, styles.accountForm]}>
        <Text accessibilityRole="header" style={styles.title}>Reset Password</Text>
        <Text style={styles.taskDetails}>Enter the email associated with your account.</Text>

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

        {message ? (
          <Text accessibilityLiveRegion="polite" style={styles.success}>{message}</Text>
        ) : null}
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
          onPress={handleRequest}
        >
          <Text style={styles.buttonText}>{submitting ? "Sending…" : "Send Reset Link"}</Text>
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
