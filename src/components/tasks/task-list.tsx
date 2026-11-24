import Feather from "@expo/vector-icons/Feather";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { Todo } from "@/db/todo";
import { styles } from "@/styles/home.styles";

export default function TaskList({ tasks, disabled, onEdit, onDelete }: {
  tasks: Todo[];
  disabled: boolean;
  onEdit: (task: Todo) => void;
  onDelete: (task: Todo) => void;
}) {
  return (
    <ScrollView style={styles.taskList}>
      {tasks.map(task => (
        <View key={task.id} style={styles.taskRow}>
          <View style={styles.taskDescription}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.taskDetails}>
              {task.dueDate
                ? new Date(task.dueDate).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                  })
                : "No due date"}
              {" · "}{task.priority}{" · "}{task.category}
            </Text>
          </View>
          <Pressable
            style={styles.editButton}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${task.title}`}
            disabled={disabled}
            onPress={() => onEdit(task)}
          >
            <Feather name="edit-2" size={20} color="#1D4ED8" />
          </Pressable>
          <Pressable
            style={styles.editButton}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${task.title}`}
            disabled={disabled}
            onPress={() => onDelete(task)}
          >
            <Feather name="trash-2" size={20} color="#B91C1C" />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
