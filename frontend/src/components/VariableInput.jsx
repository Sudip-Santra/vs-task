import { useState, useEffect, useRef } from "react";
import useStore from "@/zustand/store";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { X } from "lucide-react";
import { nodeConfig } from "@/config/nodeConfigs";

export default function VariableInput({
  id,
  value,
  onChange,
  placeholder = "Type '{{' to utilize variables",
  label = "Input",
}) {
  const { getAllNodeVariables } = useStore();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [localTextValue, setLocalTextValue] = useState("");
  const inputRef = useRef(null);
  const variablePrefixRef = useRef("");
  const lastSentValueRef = useRef(null); // Track the last value we sent to parent

  // Parse variables from text
  const parseVariables = (text) => {
    const regex = /\{\{([^}]+)\}\}/g;
    const variables = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      variables.push({
        name: match[1],
        start: match.index,
        end: match.index + match[0].length,
        full: match[0],
      });
    }
    return variables;
  };

  const existingVariables = parseVariables(value || "");

  // Get the text portion (non-variable part) of the value
  const getTextFromValue = (val) => (val || "").replace(/\{\{[^}]+\}\}/g, "");

  // Store the variable prefix in a ref so it's always current
  const variablePrefix = existingVariables.map((v) => v.full).join("");
  variablePrefixRef.current = variablePrefix;

  // Sync local text state with external value changes (only if it's a genuinely new value)
  useEffect(() => {
    const extractedText = getTextFromValue(value);
    const isSameAsWeSent = lastSentValueRef.current === value;

    // Only sync if this is NOT the value we just sent (avoids stale update loop)
    if (!isSameAsWeSent) {
      setLocalTextValue(extractedText);
      // Only clear when we actually sync from parent - this is a genuinely new external value
      lastSentValueRef.current = null;
    }
    // If same as what we sent, keep the ref so subsequent stale updates are also skipped
  }, [value]);

  // Get all available node variables for suggestions (exclude current node only)
  const allNodeVariables = getAllNodeVariables();

  const availableNodeVariables = allNodeVariables.filter((item) => {
    const isNotCurrentNode = item.nodeId !== id;
    const hasVariable = !!item.variable;

    // Remove the isNotUsed condition to allow reuse of variables
    return isNotCurrentNode && hasVariable;
  });

  // Check for {{ at cursor position in the typed text (not including variables)
  useEffect(() => {
    const textBeforeCursor = localTextValue.substring(0, cursorPosition);
    const lastTwoBraces = textBeforeCursor.slice(-2);

    if (
      lastTwoBraces === "{{" &&
      !textBeforeCursor.slice(-3, -2).match(/[{}]/)
    ) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [localTextValue, cursorPosition]);

  const handleNodeSelect = (nodeName) => {
    const textBeforeCursor = localTextValue.substring(0, cursorPosition);

    // Find the last {{ in typed text
    const lastBraceIndex = textBeforeCursor.lastIndexOf("{{");

    if (lastBraceIndex !== -1) {
      const beforeBraces = textBeforeCursor.substring(0, lastBraceIndex);
      const afterCursor = localTextValue.substring(cursorPosition);

      // Combine: existing variables + text before {{ + new variable + text after cursor
      const variableText = existingVariables.map((v) => v.full).join("");
      const newValue =
        variableText + beforeBraces + `{{${nodeName}}}` + afterCursor;

      const newLocalText = beforeBraces + afterCursor;

      setLocalTextValue(newLocalText);
      lastSentValueRef.current = newValue; // Track what we're sending
      onChange(newValue);
      setShowSuggestions(false);

      // Reset cursor position
      setTimeout(() => {
        const newCursorPos = beforeBraces.length;
        setCursorPosition(newCursorPos);
        if (inputRef.current) {
          inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
        }
      }, 0);
    }
  };

  const handleInputChange = (e) => {
    const newTypedValue = e.target.value;
    const newCursorPos = e.target.selectionStart;

    // Update local state immediately for responsive typing
    setLocalTextValue(newTypedValue);
    setCursorPosition(newCursorPos);

    // Use the ref to get current variable prefix
    const finalValue = variablePrefixRef.current + newTypedValue;

    // Track the value we're sending so sync effect knows to skip it
    lastSentValueRef.current = finalValue;
    onChange(finalValue);
  };

  const handleCursorChange = (e) => {
    setCursorPosition(e.target.selectionStart);
  };

  const handleKeyDown = (e) => {
    const hasSelection = e.target.selectionStart !== e.target.selectionEnd;

    // If there's a text selection, let the browser handle backspace/delete naturally
    if (hasSelection && (e.key === "Backspace" || e.key === "Delete")) {
      return;
    }

    // Only intercept backspace at position 0 with no selection to remove last badge
    if (
      e.key === "Backspace" &&
      e.target.selectionStart === 0 &&
      !hasSelection &&
      existingVariables.length > 0
    ) {
      removeVariable(existingVariables[existingVariables.length - 1]);
      e.preventDefault();
    }
  };

  const removeVariable = (variableToRemove) => {
    const newValue = (value || "").replace(variableToRemove.full, "");
    onChange(newValue);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "20px"; // Reset height to min to check scrollHeight correctly
      const scrollHeight = inputRef.current.scrollHeight;
      inputRef.current.style.height = Math.max(20, scrollHeight) + "px";
    }
  }, [localTextValue]);

  return (
    <div className="space-y-2 w-full">
      <div className="relative mt-1 w-full">
        <div className="w-full flex flex-col justify-start items-start gap-1">
          <label className="text-xs font-medium text-(--node-label) text-left">
            {label}
          </label>

          {/* Custom input field that simulates badges inside */}
          <div
            className="relative w-full border border-(--node-input-border) rounded px-2 py-1.5 text-xs bg-(--node-input-bg) flex items-center gap-1"
            style={{
              minHeight: "32px",
              height: "auto",
              flexWrap: "wrap",
            }}
          >
            {/* Render existing variables as inline badges */}
            {existingVariables.map((variable, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs shrink-0 whitespace-nowrap bg-(--node-badge-bg) text-(--node-badge-text)"
                style={{
                  height: "auto",
                  lineHeight: "1.2",
                }}
              >
                {variable.name}
                <button
                  onClick={() => removeVariable(variable)}
                  className="hover:bg-(--node-badge-hover) rounded-full p-0.5 ml-0.5"
                  tabIndex={-1}
                  type="button"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {/* Substituted textarea for multiline support */}
            <textarea
              ref={inputRef}
              value={localTextValue}
              onChange={handleInputChange}
              onSelect={handleCursorChange}
              onClick={handleCursorChange}
              onKeyUp={handleCursorChange}
              placeholder={existingVariables.length === 0 ? placeholder : ""}
              className="nodrag outline-0 border-0 bg-transparent text-xs text-(--node-text) placeholder:text-(--node-placeholder) flex-1 min-w-10 resize-none overflow-hidden"
              style={{
                height: "20px",
                lineHeight: "20px",
                padding: 0,
              }}
              onKeyDown={handleKeyDown}
              rows={1}
            />
          </div>
        </div>

        {showSuggestions && (
          <div className="absolute top-full left-0 w-full min-w-[180px] bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-600 rounded-md shadow-lg z-50 mt-1">
            <Command>
              <CommandInput
                placeholder="Search nodes..."
                className="h-8 text-xs"
              />
              <CommandList>
                <CommandEmpty className="text-xs p-2 text-gray-500 dark:text-gray-400">
                  No available variables found.
                </CommandEmpty>
                <CommandGroup>
                  {availableNodeVariables.map((item) => {
                    const nodeTypeConfig = nodeConfig.find(
                      (config) => config.type === item.nodeType,
                    );
                    const Icon = nodeTypeConfig?.icon;

                    return (
                      <CommandItem
                        key={item.nodeId}
                        onSelect={() => handleNodeSelect(item.variable.name)}
                        className="text-xs cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-700 aria-selected:bg-gray-100 dark:aria-selected:bg-neutral-700"
                      >
                        <div className="flex items-center gap-2">
                          {Icon ? (
                            <Icon className="size-3 text-gray-500 dark:text-gray-400" />
                          ) : (
                            <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                          )}
                          <span className="text-gray-800 dark:text-white font-medium">
                            {item.variable.name}
                          </span>
                          <span className="text-gray-400 dark:text-gray-500 text-[10px] uppercase tracking-wider">
                            {item.nodeType}
                          </span>
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
        )}
      </div>
    </div>
  );
}
