import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, Pressable, Text, TextInput, View } from "react-native";
import DueDateField from "./due-date-field";
import type { Todo } from "@/db/todo";
import { styles } from "@/styles/home.styles";

const priorities = ["Low", "Medium", "High"] as const;
const categories = ["School", "Personal", "Others"] as const;

function TaskOptions<T extends string>({ label, options, value, select, disabled }: {
  label: string;
  options: readonly T[];
  value: T;
  select: (value: T) => void;
  disabled: boolean;
}) {
  return (
    <>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.writeTaskWrapper}>
        {options.map(option => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: value === option, disabled }}
            disabled={disabled}
            onPress={() => select(option)}
            style={[styles.option, value === option && styles.selectedOption]}
          >
            <Text style={styles.fieldLabel}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

export default function TaskForm({ editing, busy, saving, onSave, onCancel }: {
  editing: Todo | null;
  busy: boolean;
  saving: boolean;
  onSave: (title: string, dueDate: string, priority: Todo["priority"], category: Todo["category"]) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Todo["priority"]>("Medium");
  const [category, setCategory] = useState<Todo["category"]>("Others");
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (busy) return;
    if (!title.trim()) {
      setError("Enter a title.");
      return;
    }

    let due = "";
    if (!editing) {
      setExpanded(true);
      const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate);
      const date = new Date(`${dueDate}T00:00:00`);
      if (
        !parts ||
        date.getFullYear() !== Number(parts[1]) ||
        date.getMonth() + 1 !== Number(parts[2]) ||
        date.getDate() !== Number(parts[3])
      ) {
        setError("Choose a valid due date.");
        return;
      }
      due = date.toISOString();
    }

    setError("");
    Keyboard.dismiss();
    if (await onSave(title.trim(), due, priority, category) && !editing) {
      setTitle("");
      setDueDate("");
      setPriority("Medium");
      setCategory("Others");
      setExpanded(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="position" style={styles.keyboardWrapper}>
      {!editing && expanded && (
        <View style={styles.taskFields}>
          <TaskOptions label="Priority" options={priorities} value={priority} select={setPriority} disabled={busy} />
          <TaskOptions label="Category" options={categories} value={category} select={setCategory} disabled={busy} />
          <Text style={styles.fieldLabel}>Due date</Text>
          <DueDateField
            value={dueDate}
            disabled={busy}
            onChange={date => {
              setDueDate(date);
              setError("");
            }}
          />
        </View>
      )}

      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <View style={styles.writeTaskWrapper}>
        <TextInput
          style={styles.input}
          accessibilityLabel="Title"
          placeholderTextColor="#566274"
          placeholder={editing ? "Edit your task" : "What needs to be done?"}
          onFocus={() => !editing && setExpanded(true)}
          onSubmitEditing={() => void submit()}
          value={title}
          onChangeText={setTitle}
          editable={!busy}
          maxLength={200}
        />
        <Pressable
          style={[styles.addWrapper, busy && styles.disabled]}
          accessibilityRole="button"
          accessibilityLabel={editing ? "Save changes" : "Add task"}
          accessibilityState={{ busy: saving, disabled: busy }}
          disabled={busy}
          onPress={() => void submit()}
        >
          <Text style={styles.fieldLabel}>{saving ? "…" : editing ? "✓" : "+"}</Text>
        </Pressable>
        {editing && (
          <Pressable accessibilityRole="button" disabled={busy} onPress={onCancel}>
            <Text style={styles.link}>Cancel</Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
