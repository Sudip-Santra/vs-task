import { useState, useEffect, useCallback, useRef } from "react";
import useStore from "@/zustand/store";

export function useNodeField(id, data, fieldName, defaultValue = "") {
  const { updateNodeData } = useStore();
  const [value, setValue] = useState(data[fieldName] ?? defaultValue);
  const lastSetValueRef = useRef(value); // Track the last value we set

  const dataFieldValue = data[fieldName];

  useEffect(() => {
    // Only sync from data if:
    // 1. dataFieldValue exists (or is explicitly set, including empty string from external source)
    // 2. It's different from current value
    // 3. It's different from what we last set (to avoid race condition with zustand updates)
    if (dataFieldValue !== undefined && dataFieldValue !== value && dataFieldValue !== lastSetValueRef.current) {
      setValue(dataFieldValue);
      lastSetValueRef.current = dataFieldValue;
    }
  }, [dataFieldValue, value, fieldName]);

  const handleChange = useCallback(
    (newValue) => {
      lastSetValueRef.current = newValue; // Track what we're setting
      setValue(newValue);
      updateNodeData(id, { [fieldName]: newValue });
    },
    [id, fieldName, updateNodeData]
  );

  return [value, handleChange];
}
