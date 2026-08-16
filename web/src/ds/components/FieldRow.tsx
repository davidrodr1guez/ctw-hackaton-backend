import React from "react";

export type FieldRowType = "text" | "number" | "select";

export interface FieldRowProps {
  /** Tracked uppercase label above the control. */
  label: string;
  value?: string;
  placeholder?: string;
  /** Micro line under the control explaining the rule behind the field. */
  hint?: string;
  type?: FieldRowType;
  /** Options when `type` is "select". */
  options?: string[];
  onChange?: (value: string) => void;
}

/**
 * A form line: label above, value on a hairline underline. Controls in this
 * system are ruled, not boxed — a filled input field would read as a foreign part.
 */
export function FieldRow({
  label,
  value,
  placeholder,
  hint,
  type = "text",
  options = [],
  onChange,
}: FieldRowProps) {
  return (
    <label className="k-field">
      <span className="k-field__label">{label}</span>
      {type === "select" ? (
        <select
          className="k-field__control"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="k-field__control"
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
        />
      )}
      {hint && <span className="k-field__hint">{hint}</span>}
    </label>
  );
}
