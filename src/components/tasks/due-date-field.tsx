import { useState } from "react";
import { Keyboard, Platform, Text, TouchableOpacity } from "react-native";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { styles } from "@/styles/home.styles";

export type DueDateFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export default function DueDateField({ value, onChange, disabled }: DueDateFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.fieldInput}
        accessibilityRole="button"
        accessibilityLabel="Due date"
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
      >
        <Text>{value || "Select due date"}</Text>
      </TouchableOpacity>
      {open && (
        <DateTimePicker
          value={value ? new Date(`${value}T00:00:00`) : new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          presentation="dialog"
          onDismiss={() => setOpen(false)}
          onValueChange={(_, date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            onChange(`${year}-${month}-${day}`);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
