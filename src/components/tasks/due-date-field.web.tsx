import type { DueDateFieldProps } from "./due-date-field";

export default function DueDateField({ value, onChange, disabled }: DueDateFieldProps) {
  return (
    <input
      type="date"
      aria-label="Due date"
      value={value}
      onChange={event => onChange(event.target.value)}
      disabled={disabled}
      style={{
        boxSizing: "border-box",
        width: "100%",
        minHeight: 44,
        padding: "8px 12px",
        color: "#172033",
        background: "#fff",
        border: "1px solid #768294",
        borderRadius: 12,
        font: "inherit",
      }}
    />
  );
}
