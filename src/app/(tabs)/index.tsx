import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "@/auth/AuthContext";
import { ThemedView } from "@/components/themed-view";
import TaskForm from "@/components/tasks/task-form";
import TaskList from "@/components/tasks/task-list";
import { addTodo, deleteTodo, getTodos, restoreTodo, syncNow, updateTodo } from "@/db/task-store";
import type { Todo } from "@/db/todo";
import { styles } from "@/styles/home.styles";

export default function HomeScreen() {
  const { user, loading } = useAuth();
  if (loading) return <ActivityIndicator accessibilityLabel="Restoring session" />;
  if (!user) return <Redirect href="/login" />;
  return <TasksScreen key={user.id} />;
}

function TasksScreen() {
  const [tasks, setTasks] = useState<Todo[]>([]);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [confirming, setConfirming] = useState<Todo | null>(null);
  const [deletedTask, setDeletedTask] = useState<Todo | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<"save" | "delete" | "undo" | null>(null);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [status, setStatus] = useState("");
  const deleteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelDelete = useRef<View>(null);

  function clearUndoTimer() {
    if (deleteTimer.current !== null) clearTimeout(deleteTimer.current);
    deleteTimer.current = null;
  }

  function startUndoTimer() {
    clearUndoTimer();
    deleteTimer.current = setTimeout(() => setDeletedTask(null), 3000);
  }

  const refreshTasks = useCallback(async () => {
    setListError("");
    try {
      setTasks(await getTodos());
    } catch {
      setListError("Could not load the task list. Try refreshing.");
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      await syncNow();
      await refreshTasks();
    } finally {
      setLoading(false);
    }
  }, [refreshTasks]);

  useEffect(() => { void loadTasks(); }, [loadTasks]);
  useEffect(() => clearUndoTimer, []);
  useEffect(() => {
    if (confirming) cancelDelete.current?.focus();
  }, [confirming]);

  async function perform(
    kind: "save" | "delete" | "undo",
    fallback: string,
    operation: () => Promise<void>,
  ) {
    if (pending) return false;
    setPending(kind);
    setActionError("");
    setStatus("");
    try {
      await operation();
      void syncNow();
      return true;
    } catch (error) {
      setActionError(error instanceof Error ? error.message : fallback);
      return false;
    } finally {
      setPending(null);
    }
  }

  function saveTask(title: string, dueDate: string, priority: Todo["priority"], category: Todo["category"]) {
    return perform("save", "Could not save the task.", async () => {
      if (editing) {
        await updateTodo(editing.id, title);
        setEditing(null);
        setStatus("Task updated.");
      } else {
        await addTodo(title, dueDate, priority, category);
        setStatus("Task added.");
      }
      await refreshTasks();
    });
  }

  function confirmDelete(task: Todo) {
    return perform("delete", "Could not delete the task.", async () => {
      const deleted = await deleteTodo(task);
      setConfirming(null);
      setTasks(items => items.filter(item => item.id !== task.id));
      setDeletedTask(deleted);
      startUndoTimer();
    });
  }

  async function undoDelete(task: Todo) {
    clearUndoTimer();
    const restored = await perform("undo", "Could not restore the task.", async () => {
      await restoreTodo(task);
      setDeletedTask(null);
      setStatus("Task restored.");
      await refreshTasks();
    });
    if (!restored) startUndoTimer();
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.taskWrapper}>
        <View style={styles.listHeader}>
          <Text accessibilityRole="header" style={styles.title}>Todo List</Text>
          <Pressable accessibilityRole="button" disabled={loading || !!pending} onPress={() => void loadTasks()}>
            <Text style={styles.link}>{listError ? "Retry" : "Refresh"}</Text>
          </Pressable>
        </View>
        {loading && <ActivityIndicator accessibilityLabel="Loading tasks" />}
        {listError ? <Text accessibilityRole="alert" style={styles.error}>{listError}</Text> : null}
        {!loading && !listError && tasks.length === 0 && (
          <Text style={styles.taskDetails}>No tasks yet.</Text>
        )}
        <TaskList tasks={tasks} disabled={!!editing || !!confirming || !!pending} onEdit={setEditing} onDelete={setConfirming} />
      </View>

      {confirming && (
        <View style={styles.confirmation} onAccessibilityEscape={() => setConfirming(null)}>
          <Text accessibilityRole="header" style={styles.fieldLabel}>Delete {confirming.title}?</Text>
          <View style={styles.writeTaskWrapper}>
            <Pressable ref={cancelDelete} accessibilityRole="button" disabled={!!pending} onPress={() => setConfirming(null)}>
              <Text style={styles.link}>Cancel</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => void confirmDelete(confirming)}>
              <Text style={styles.error}>{pending === "delete" ? "Deleting…" : "Delete"}</Text>
            </Pressable>
          </View>
        </View>
      )}
      {deletedTask && (
        <View style={styles.undoBanner}>
          <Text accessibilityLiveRegion="polite" style={styles.undoText}>Task deleted.</Text>
          <Pressable accessibilityRole="button" disabled={!!pending} onPress={() => void undoDelete(deletedTask)}>
            <Text style={styles.undoText}>{pending === "undo" ? "Restoring…" : "Undo"}</Text>
          </Pressable>
        </View>
      )}
      {status ? <Text accessibilityLiveRegion="polite" style={styles.status}>{status}</Text> : null}
      {actionError ? <Text accessibilityRole="alert" style={[styles.status, styles.error]}>{actionError}</Text> : null}

      <TaskForm
        key={editing?.id ?? "new"}
        editing={editing}
        saving={pending === "save"}
        busy={loading || !!pending || !!confirming}
        onSave={saveTask}
        onCancel={() => {
          setEditing(null);
          setActionError("");
        }}
      />
    </ThemedView>
  );
}
