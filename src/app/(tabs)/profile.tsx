import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/auth/AuthContext";
import { styles } from "@/styles/home.styles";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Redirect } from "expo-router";

export default function Profile() {
  const { user, loading, updateProfile, signOut } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState<"save" | "logout" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
    }
  }, [user]);

  if (loading) return <ActivityIndicator accessibilityLabel="Restoring session" />;
  if (!user) return <Redirect href="/login" />;

  const handleSave = async () => {
    if (pending) return;
    setMessage("");
    setError("");
    const nextUsername = username.trim();
    const nextEmail = email.trim().toLowerCase();

    if (!nextUsername || !nextEmail) {
      setError("Username and email are required.");
      return;
    }

    try {
      setPending("save");
      await updateProfile(nextUsername, nextEmail);
      setMessage("Your changes were saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update your profile.");
    } finally {
      setPending(null);
    }
  };

  const handleLogout = async () => {
    if (pending) return;
    setPending("logout");
    setMessage("");
    setError("");
    try {
      await signOut();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to log out. Try again.");
    } finally {
      setPending(null);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.taskWrapper, styles.taskFields, styles.accountForm]}>
        <Text accessibilityRole="header" style={styles.title}>Profile</Text>

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Username"
          editable={!pending}
          placeholderTextColor="#566274"
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.fieldInput}
          accessibilityLabel="Email"
          editable={!pending}
          placeholderTextColor="#566274"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        {message ? <Text accessibilityLiveRegion="polite" style={styles.success}>{message}</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <Pressable
          style={[styles.button, !!pending && styles.disabled]}
          accessibilityRole="button"
          onPress={handleSave}
          disabled={!!pending}
        >
          <Text style={styles.buttonText}>
            {pending === "save" ? "Saving…" : "Save Changes"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.accountLoginButton}
          accessibilityRole="button"
          disabled={!!pending}
          onPress={handleLogout}
        >
          <Text style={styles.accountLoginButtonText}>{pending === "logout" ? "Logging out…" : "Log out"}</Text>
        </Pressable>
      </View>
    </ThemedView>
  );
}
