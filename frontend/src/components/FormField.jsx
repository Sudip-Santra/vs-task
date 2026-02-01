import React from "react";
import { HelpCircle } from "lucide-react";
import VariableInput from "@/components/VariableInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  error,
  className = "",
}) {
  return (
    <div className="w-full flex flex-col gap-1">
      <label className="text-xs font-medium text-(--node-label) text-left">
        {label}
      </label>
      <input
        value={value}
        onChange={onChange}
        className={`h-8 outline-none border border-(--node-input-border) bg-(--node-input-bg) text-(--node-text) placeholder:text-(--node-placeholder) rounded px-2 text-xs w-full focus:border-(--node-input-focus) transition-colors ${
          error ? "border-red-500" : ""
        } ${className}`}
        placeholder={placeholder}
      />
      {error && <div className="text-xs text-red-500">{error}</div>}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  helpIcon = false,
}) {
  return (
    <div className="w-full space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-(--node-label) flex items-center gap-1 text-left">
          {label}
          {helpIcon && (
            <HelpCircle className="size-3 text-(--node-placeholder)" />
          )}
        </label>
        <span className="text-xs text-(--node-accent) font-medium">
          Dropdown
        </span>
      </div>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 rounded w-full text-xs border-(--node-input-border) bg-(--node-input-bg) text-(--node-text)">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-xs"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function VariableField({ id, value, onChange, label, placeholder }) {
  return (
    <VariableInput
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      label={label}
    />
  );
}
