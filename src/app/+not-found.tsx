import { Link } from "expo-router";
import { Text, View } from "react-native";
import { ThemedView } from "@/components/themed-view";
import { styles } from "@/styles/home.styles";

export default function NotFound() {
  return (
    <ThemedView style={styles.container}>
      <View style={[styles.taskWrapper, styles.taskFields, styles.accountForm]}>
        <Text accessibilityRole="header" style={styles.title}>Page not found</Text>
        <Link href="/" style={styles.link}>Back to Todo List</Link>
      </View>
    </ThemedView>
  );
}
