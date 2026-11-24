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

export default function Login() {
  const router = useRouter();
  const { user, loading, restoreError, signInWithCredentials } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  if (loading) {
    return <ActivityIndicator accessibilityLabel="Restoring session" />;
  }

  if (user) {
    return <Redirect href="/" />;
  }

  const handleLogin = async () => {
    if (submitting) return;
    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier || !password) {
      setError("Enter your username/email and password.");
      return;
    }

    setSubmitting(true);
    try {
      setError("");
      await signInWithCredentials(trimmedIdentifier, password);
      setIdentifier("");
      setPassword("");
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.taskWrapper, styles.taskFields, styles.accountForm]}>
        <Text accessibilityRole="header" style={styles.title}>Login</Text>

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Username or Email"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="Username or Email"
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Password"
          editable={!submitting}
          placeholderTextColor="#566274"
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error || restoreError ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error || restoreError}
          </Text>
        ) : null}

        <Pressable
          style={[styles.button, (submitting) && styles.disabled]}
          accessibilityRole="button"
          accessibilityState={{ busy: submitting, disabled: submitting }}
          disabled={submitting}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>{submitting ? "Logging in…" : "Login"}</Text>
        </Pressable>

        <Link href="/forgot-password" asChild>
          <Pressable style={styles.accountLoginButton}>
            <Text style={styles.accountLoginButtonText}>
              Forgot your password?
            </Text>
          </Pressable>
        </Link>

        <Link href="/(tabs)/signup" asChild>
          <Pressable style={styles.accountLoginButton}>
            <Text style={styles.accountLoginButtonText}>
              New to ToDo? Sign up
            </Text>
          </Pressable>
        </Link>
      </View>
    </ThemedView>
  );
}
