# VectorShift Frontend Technical Assessment - Documentation

## 🚀 Demo
👉 [Watch Demo Video](https://drive.google.com/file/d/17JRwUUbTgInf5kFX7iOdQT19hK0VsI8q/view?usp=sharing)

## Table of Contents

1. [Project Setup](#project-setup)
2. [Folder Structure](#folder-structure)
3. [Part 1: Node Abstraction](#part-1-node-abstraction)
4. [Part 2: Styling](#part-2-styling)
5. [Part 3: Text Node Logic](#part-3-text-node-logic)
6. [Part 4: Backend Integration](#part-4-backend-integration)
7. [Summary](#summary)

---

## Project Setup

### Prerequisites

- **Node.js** (v18+)
- **npm** (v9+)
- **Python** (v3.8+)
- **pip**

### Running the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   
   The frontend will be available at `http://localhost:5173`

### Running the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   
   **Windows (PowerShell):**
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
   
   **Windows (Command Prompt):**
   ```cmd
   .\venv\Scripts\activate.bat
   ```
   
   **macOS/Linux:**
   ```bash
   source venv/bin/activate
   ```

4. Install dependencies from requirements.txt:
   ```bash
   pip install -r requirements.txt
   ```

5. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```
   
   The backend will be available at `http://localhost:8000`

---

## Folder Structure

```
vs-assignment/
├── .gitignore                     # Git ignore file (includes venv/)
├── backend/
│   ├── main.py                    # FastAPI backend with DAG validation
│   └── requirements.txt           # Python dependencies
│
└── frontend/
    ├── package.json               # Dependencies and scripts
    ├── vite.config.js             # Vite configuration with path aliases
    ├── index.html                 # Entry HTML file
    │
    └── src/
        ├── App.jsx                # Main application component
        ├── main.jsx               # React entry point
        ├── index.css              # Global styles & CSS variables
        │
        ├── components/
        │   ├── CustomEdge.jsx     # Custom edge with delete button
        │   ├── FormField.jsx      # Reusable form field components
        │   ├── PipelineDialog.jsx # Results dialog after submission
        │   ├── Submit.jsx         # Submit button with loading state
        │   ├── ThemeToggle.jsx    # Dark/Light mode toggle
        │   ├── Topbar.jsx         # Top navigation with node buttons
        │   ├── VariableInput.jsx  # Variable-aware text input
        │   └── ui/                # shadcn/ui components
        │
        ├── config/
        │   ├── FlowEditor.jsx     # React Flow canvas configuration
        │   └── nodeConfigs.js     # Node type definitions (CENTRAL CONFIG)
        │
        ├── hooks/
        │   ├── useNodeField.js    # Hook for node field state management
        │   └── useNodeVariable.js # Hook for variable management
        │
        ├── lib/
        │   ├── constants.js       # Application constants
        │   ├── submitPipeline.js  # API submission logic
        │   └── utils.js           # Utility functions
        │
        ├── nodes/
        │   ├── DefaultComponent.jsx  # Fallback component
        │   ├── NodeWrapper.jsx       # Universal node wrapper (CORE ABSTRACTION)
        │   └── all-nodes/            # Individual node implementations
        │       ├── InputNode.jsx
        │       ├── OutputNode.jsx
        │       ├── LLMNode.jsx
        │       ├── TextNode.jsx
        │       ├── CalculateNode.jsx    # NEW NODE
        │       ├── ConditionalNode.jsx  # NEW NODE
        │       ├── CounterNode.jsx      # NEW NODE
        │       ├── DateTimeNode.jsx     # NEW NODE
        │       └── TextJoinNode.jsx     # NEW NODE
        │
        └── zustand/
            └── store.js           # Global state management
```

---

## Part 1: Node Abstraction

The node abstraction system was designed to enable rapid creation of new nodes while maintaining consistency across all node types. The architecture follows a **configuration-driven approach** with three core components:

### Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌───────────────────┐
│  nodeConfigs.js │────▶│  NodeWrapper.jsx │────▶│  Individual Node  │
│  (Configuration) │     │  (Core Wrapper)  │     │  Components       │
└─────────────────┘     └──────────────────┘     └───────────────────┘
```

### 1. Central Configuration File

**File:** `frontend/src/config/nodeConfigs.js`

This is the single source of truth for all node types. Each node is defined with its metadata, handles, and variables.

```javascript
import {
  FileInput,
  FileOutput,
  BrainCircuit,
  FileText,
  Calculator,
  Merge,
  Split,
  Hash,
  CalendarDays
} from "lucide-react";
import InputNode from "@/nodes/all-nodes/InputNode";
import OutputNode from "@/nodes/all-nodes/OutputNode";
import LLMNode from "@/nodes/all-nodes/LLMNode";
import TextNode from "@/nodes/all-nodes/TextNode";
import MathNode from "@/nodes/all-nodes/CalculateNode";
import IfElseNode from "@/nodes/all-nodes/ConditionalNode";
import CounterNode from "@/nodes/all-nodes/CounterNode";
import DateTimeNode from "@/nodes/all-nodes/DateTimeNode";
import TextJoinNode from "@/nodes/all-nodes/TextJoinNode";

export const nodeConfig = [
  {
    type: "input",
    label: "Input",
    description: "Pass data of different types into your workflow",
    icon: FileInput,
    component: InputNode,
    handles: [
      {
        type: "source",
        position: "right",
        id: "input",
      },
    ],
    variables: [{ id: "input_var", name: "input_01", type: "text" }],
  },
  {
    type: "output",
    label: "Output",
    description: "Display and export results from your workflow",
    icon: FileOutput,
    component: OutputNode,
    handles: [{ type: "target", position: "left", id: "prompt" }],
    variables: [{ id: "output_var", name: "output_01", type: "text" }],
  },
  {
    type: "llm",
    label: "LLM",
    description: "Process text using AI language models",
    icon: BrainCircuit,
    component: LLMNode,
    handles: [
      {
        type: "target",
        position: "left",
        id: "prompt",
        style: { top: "30%" },
      },
      {
        type: "target",
        position: "left",
        id: "context",
        style: { top: "70%" },
      },
      {
        type: "source",
        position: "right",
        id: "response",
        style: { top: "50%" },
      },
    ],
    variables: [{ id: "llm_var", name: "llm_response", type: "text" }],
  },
  // ... more node configurations
];
```

**Key Configuration Properties:**

| Property | Description |
|----------|-------------|
| `type` | Unique identifier for the node type |
| `label` | Display name shown in UI |
| `description` | Short description of node functionality |
| `icon` | Lucide icon component |
| `component` | React component for node content |
| `handles` | Array of input/output connection points |
| `variables` | Default variables for the node |

### 2. Universal Node Wrapper

**File:** `frontend/src/nodes/NodeWrapper.jsx`

The `NodeWrapper` component provides a consistent structure for all nodes, handling:
- Header with icon, label, and close button
- Description display
- Variable name input
- Handle rendering
- Dynamic content injection

```jsx
import useStore from "@/zustand/store";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { X } from "lucide-react";
import DefaultComponent from "./DefaultComponent";

const positionMap = {
  top: Position.Top,
  bottom: Position.Bottom,
  left: Position.Left,
  right: Position.Right,
};

const NodeWrapper = ({ data, config, id }) => {
  const NodeComponent = config.component ? config.component : DefaultComponent;
  const { deleteElements } = useReactFlow();
  const { updateNodeVariable } = useStore();

  return (
    <div className="w-[220px] relative bg-[var(--node-bg)] border border-[var(--node-border)] rounded-md">
      {/* Header Section with background */}
      <div className="px-3 pt-3 pb-2 bg-[var(--node-header-bg)] border-b border-[var(--node-header-border)] rounded-t-md">
        {/* Title Row - Icon, Label, Close Button */}
        <div className="flex items-start justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <config.icon className="size-4 text-[var(--node-title)]" />
            <h3 className="text-sm font-semibold text-[var(--node-title)]">
              {config.label}
            </h3>
          </div>
          <button
            className="w-4 h-4 flex items-center justify-center border border-[var(--node-border)] rounded-full text-[var(--node-btn-text)] hover:text-white hover:bg-red-500 hover:border-red-500 transition-colors bg-[var(--node-bg)] cursor-pointer"
            onClick={() => deleteElements({ nodes: [{ id }] })}
          >
            <X className="size-2.5" strokeWidth={2} />
          </button>
        </div>

        {/* Description - Left aligned */}
        <p className="text-xs text-[var(--node-description)] leading-relaxed text-left">
          {config.description}
        </p>
      </div>

      {/* Variable Name Input */}
      <div className="px-3 pt-3 pb-2">
        <input
          type="text"
          className="nodrag w-full text-center border border-[var(--node-header-border)] outline-none bg-[var(--node-header-bg)] py-2 px-2 rounded text-xs font-medium text-[var(--node-text)] focus:border-[var(--node-input-focus)] transition-colors"
          value={data.variables[0]?.name || ""}
          onChange={(e) => {
            if (data.variables?.[0]?.id) {
              updateNodeVariable(id, data.variables[0].id, {
                name: e.target.value,
              });
              data.variables[0].name = e.target.value;
            }
          }}
        />
      </div>

      {/* Node Content */}
      <div className="px-3 pb-3">
        <NodeComponent data={data} id={id} />
      </div>

      {/* Handles from config */}
      {config.handles?.map((h, idx) => (
        <Handle
          key={idx}
          type={h.type}
          position={positionMap[h.position]}
          id={h.id}
          style={h.style || {}}
        />
      ))}
    </div>
  );
};

export default NodeWrapper;
```

### 3. Dynamic Node Type Registration

**File:** `frontend/src/config/FlowEditor.jsx`

Node types are automatically registered from the configuration:

```javascript
import { nodeConfig } from "./nodeConfigs";
import NodeWrapper from "@/nodes/NodeWrapper";

const nodeTypes = nodeConfig.reduce((acc, cfg) => {
  acc[cfg.type] = (props) => <NodeWrapper {...props} config={cfg} />;
  return acc;
}, {});
```

### 4. Five New Custom Nodes

To demonstrate the flexibility of the abstraction, five new nodes were created:

#### A. Calculate Node (Math Operations)

**File:** `frontend/src/nodes/all-nodes/CalculateNode.jsx`

```jsx
import React from "react";
import { useNodeField } from "@/hooks/useNodeField";
import { VariableField, SelectField } from "@/components/FormField";

const operations = [
  { value: "add", label: "Add (+)" },
  { value: "subtract", label: "Subtract (-)" },
  { value: "multiply", label: "Multiply (×)" },
  { value: "divide", label: "Divide (÷)" },
];

export default function MathNode({ id, data }) {
  const [number1, handleNumber1Change] = useNodeField(id, data, "number1");
  const [number2, handleNumber2Change] = useNodeField(id, data, "number2");
  const [operation, handleOperationChange] = useNodeField(
    id,
    data,
    "operation",
    "add",
  );

  return (
    <div className="space-y-3 w-full">
      <VariableField
        id={id}
        value={number1}
        onChange={handleNumber1Change}
        placeholder="Type '{{' to utilize variables"
        label="Number 1"
      />

      <SelectField
        label="Operation"
        value={operation}
        onChange={handleOperationChange}
        options={operations}
      />

      <VariableField
        id={id}
        value={number2}
        onChange={handleNumber2Change}
        placeholder="Type '{{' to utilize variables"
        label="Number 2"
      />
    </div>
  );
}
```

#### B. Conditional Node (If/Else Logic)

**File:** `frontend/src/nodes/all-nodes/ConditionalNode.jsx`

```jsx
import React from "react";
import { useNodeField } from "@/hooks/useNodeField";
import { VariableField, SelectField } from "@/components/FormField";

const conditions = [
  { value: "empty", label: "Is Empty" },
  { value: "not_empty", label: "Is Not Empty" },
  { value: "equals", label: "Equals" },
  { value: "contains", label: "Contains" },
];

export default function IfElseNode({ id, data }) {
  const [input, handleInputChange] = useNodeField(id, data, "input");
  const [condition, handleConditionChange] = useNodeField(
    id,
    data,
    "condition",
    "empty",
  );
  const [compareValue, handleCompareChange] = useNodeField(
    id,
    data,
    "compareValue",
  );

  return (
    <div className="space-y-3 w-full">
      <VariableField
        id={id}
        value={input}
        onChange={handleInputChange}
        placeholder="Type '{{' to utilize variables"
        label="Input"
      />

      <SelectField
        label="Condition"
        value={condition}
        onChange={handleConditionChange}
        options={conditions}
      />

      {(condition === "equals" || condition === "contains") && (
        <VariableField
          id={id}
          value={compareValue}
          onChange={handleCompareChange}
          placeholder="Type '{{' to utilize variables"
          label="Compare With"
        />
      )}
    </div>
  );
}
```

#### C. Counter Node (Numeric Tracking)

**File:** `frontend/src/nodes/all-nodes/CounterNode.jsx`

```jsx
import React from "react";
import { useNodeField } from "@/hooks/useNodeField";
import { VariableField, SelectField, TextInput } from "@/components/FormField";

const operations = [
  { value: "increment", label: "Add (+)" },
  { value: "decrement", label: "Subtract (-)" },
  { value: "reset", label: "Reset to 0" },
];

export default function CounterNode({ id, data }) {
  const [currentValue, handleValueChange] = useNodeField(
    id,
    data,
    "currentValue",
    "0",
  );
  const [operation, handleOperationChange] = useNodeField(
    id,
    data,
    "operation",
    "increment",
  );
  const [step, handleStepChange] = useNodeField(id, data, "step", "1");

  return (
    <div className="space-y-3 w-full">
      <VariableField
        id={id}
        value={currentValue}
        onChange={handleValueChange}
        placeholder="Type '{{' to utilize variables"
        label="Current Value"
      />

      <SelectField
        label="Operation"
        value={operation}
        onChange={handleOperationChange}
        options={operations}
      />

      {operation !== "reset" && (
        <TextInput
          label="Step"
          value={step}
          onChange={(e) => handleStepChange(e.target.value)}
          placeholder="1"
        />
      )}
    </div>
  );
}
```

#### D. DateTime Node (Date Manipulation)

**File:** `frontend/src/nodes/all-nodes/DateTimeNode.jsx`

```jsx
import React from "react";
import { useNodeField } from "@/hooks/useNodeField";
import { VariableField, SelectField } from "@/components/FormField";

const operations = [
  { value: "now", label: "Current Date/Time" },
  { value: "format", label: "Format Date" },
  { value: "add_days", label: "Add Days" },
  { value: "subtract_days", label: "Subtract Days" },
];

const formats = [
  { value: "YYYY-MM-DD", label: "2024-01-15" },
  { value: "DD/MM/YYYY", label: "15/01/2024" },
  { value: "MM/DD/YYYY", label: "01/15/2024" },
  { value: "full", label: "January 15, 2024" },
];

export default function DateTimeNode({ id, data }) {
  const [inputDate, handleDateChange] = useNodeField(id, data, "inputDate");
  const [operation, handleOperationChange] = useNodeField(
    id,
    data,
    "operation",
    "now",
  );
  const [format, handleFormatChange] = useNodeField(
    id,
    data,
    "format",
    "YYYY-MM-DD",
  );
  const [days, handleDaysChange] = useNodeField(id, data, "days", "1");

  return (
    <div className="space-y-3 w-full">
      <SelectField
        label="Operation"
        value={operation}
        onChange={handleOperationChange}
        options={operations}
      />

      {operation !== "now" && (
        <VariableField
          id={id}
          value={inputDate}
          onChange={handleDateChange}
          placeholder="Type '{{' to utilize variables"
          label="Input Date"
        />
      )}

      {operation === "format" && (
        <SelectField
          label="Format"
          value={format}
          onChange={handleFormatChange}
          options={formats}
        />
      )}

      {(operation === "add_days" || operation === "subtract_days") && (
        <VariableField
          id={id}
          value={days}
          onChange={handleDaysChange}
          placeholder="Type '{{' to utilize variables"
          label="Days"
        />
      )}
    </div>
  );
}
```

#### E. Text Join Node (Merge Strings)

**File:** `frontend/src/nodes/all-nodes/TextJoinNode.jsx`

```jsx
import React from "react";
import { useNodeField } from "@/hooks/useNodeField";
import { VariableField, TextInput } from "@/components/FormField";

export default function TextJoinNode({ id, data }) {
  const [text1, handleText1Change] = useNodeField(id, data, "text1");
  const [text2, handleText2Change] = useNodeField(id, data, "text2");
  const [separator, handleSeparatorChange] = useNodeField(
    id,
    data,
    "separator",
    " ",
  );

  return (
    <div className="space-y-3 w-full">
      <VariableField
        id={id}
        value={text1}
        onChange={handleText1Change}
        placeholder="Type '{{' to utilize variables"
        label="Text 1"
      />

      <VariableField
        id={id}
        value={text2}
        onChange={handleText2Change}
        placeholder="Type '{{' to utilize variables"
        label="Text 2"
      />

      <TextInput
        label="Separator"
        value={separator}
        onChange={(e) => handleSeparatorChange(e.target.value)}
        placeholder="Space, comma, etc..."
      />
    </div>
  );
}
```

### 5. Reusable Hooks

#### useNodeField Hook

**File:** `frontend/src/hooks/useNodeField.js`

This hook simplifies field state management within nodes:

```javascript
import { useState, useEffect, useCallback, useRef } from "react";
import useStore from "@/zustand/store";

export function useNodeField(id, data, fieldName, defaultValue = "") {
  const { updateNodeData } = useStore();
  const [value, setValue] = useState(data[fieldName] ?? defaultValue);
  const lastSetValueRef = useRef(value);

  const dataFieldValue = data[fieldName];

  useEffect(() => {
    if (dataFieldValue !== undefined && dataFieldValue !== value && dataFieldValue !== lastSetValueRef.current) {
      setValue(dataFieldValue);
      lastSetValueRef.current = dataFieldValue;
    }
  }, [dataFieldValue, value, fieldName]);

  const handleChange = useCallback(
    (newValue) => {
      lastSetValueRef.current = newValue;
      setValue(newValue);
      updateNodeData(id, { [fieldName]: newValue });
    },
    [id, fieldName, updateNodeData]
  );

  return [value, handleChange];
}
```

### 6. Reusable Form Components

**File:** `frontend/src/components/FormField.jsx`

Common form field components used across nodes:

```jsx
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
      <label className="text-xs font-medium text-[var(--node-label)] text-left">
        {label}
      </label>
      <input
        value={value}
        onChange={onChange}
        className={`h-8 outline-none border border-[var(--node-input-border)] bg-[var(--node-input-bg)] text-[var(--node-text)] placeholder:text-[var(--node-placeholder)] rounded px-2 text-xs w-full focus:border-[var(--node-input-focus)] transition-colors ${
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
        <label className="text-xs font-medium text-[var(--node-label)] flex items-center gap-1 text-left">
          {label}
          {helpIcon && (
            <HelpCircle className="size-3 text-[var(--node-placeholder)]" />
          )}
        </label>
        <span className="text-xs text-[var(--node-accent)] font-medium">
          Dropdown
        </span>
      </div>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 rounded w-full text-xs border-[var(--node-input-border)] bg-[var(--node-input-bg)] text-[var(--node-text)]">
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
```

### Benefits of This Abstraction

1. **Single Configuration Point**: Add new nodes by adding an entry to `nodeConfigs.js`
2. **Consistent Styling**: All nodes share the same wrapper structure
3. **Reusable Components**: Form fields and hooks are shared across nodes
4. **Easy Maintenance**: Changes to the wrapper affect all nodes
5. **Type Safety**: Configuration structure ensures required properties
6. **Rapid Development**: New nodes can be created in minutes

---

## Part 2: Styling

The application features a comprehensive theming system with both light and dark modes, using CSS custom properties for consistency.

### Theme Implementation

#### CSS Variables System

**File:** `frontend/src/index.css`

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  /* ... base theme variables ... */

  /* Node-specific variables - Light mode */
  --node-bg: #ffffff;
  --node-border: #d1d5db;
  --node-header-bg: #eef2ff;
  --node-header-border: #c7d2fe;
  --node-accent: #6366f1;
  --node-accent-light: #e0e7ff;
  --node-handle: #6366f1;
  --node-handle-border: #ffffff;
  --node-edge: #6366f1;

  /* Node text colors */
  --node-title: #1f2937;
  --node-description: #6b7280;
  --node-label: #4b5563;
  --node-text: #374151;
  --node-placeholder: #9ca3af;

  /* Node input colors */
  --node-input-bg: #ffffff;
  --node-input-border: #d1d5db;
  --node-input-focus: #6366f1;

  /* Node badge colors */
  --node-badge-bg: #e0e7ff;
  --node-badge-text: #3730a3;
  --node-badge-hover: #c7d2fe;

  /* Node button colors */
  --node-btn-text: #9ca3af;
  --node-btn-hover: #4b5563;
  --node-btn-bg-hover: rgba(0, 0, 0, 0.05);
}

.dark {
  --background: oklch(0.145 0.02 45);
  --foreground: oklch(0.95 0.02 60);
  /* ... dark theme variables ... */

  /* Node-specific variables - Dark mode (Orange accent) */
  --node-bg: #1c1917;
  --node-border: rgba(249, 115, 22, 0.3);
  --node-header-bg: rgba(249, 115, 22, 0.08);
  --node-header-border: rgba(249, 115, 22, 0.2);
  --node-accent: #f97316;
  --node-accent-light: rgba(249, 115, 22, 0.15);
  --node-handle: #f97316;
  --node-handle-border: #1c1917;
  --node-edge: #f97316;

  /* Node text colors - Dark mode */
  --node-title: #f5f5f5;
  --node-description: #a3a3a3;
  --node-label: #d4d4d4;
  --node-text: #e5e5e5;
  --node-placeholder: #737373;

  /* Node input colors - Dark mode */
  --node-input-bg: rgba(249, 115, 22, 0.05);
  --node-input-border: rgba(249, 115, 22, 0.25);
  --node-input-focus: #fb923c;

  /* Node badge colors - Dark mode */
  --node-badge-bg: rgba(249, 115, 22, 0.2);
  --node-badge-text: #fdba74;
  --node-badge-hover: rgba(249, 115, 22, 0.3);
}
```

#### React Flow Styling

```css
/* Handle styling for better visibility */
.react-flow__handle {
  width: 12px !important;
  height: 12px !important;
  min-width: 12px !important;
  min-height: 12px !important;
  background: var(--node-handle) !important;
  border: 2px solid var(--node-handle-border) !important;
  border-radius: 50% !important;
}

.react-flow__handle-connecting,
.react-flow__handle-valid {
  background: var(--node-accent) !important;
  transform: scale(1.2);
}

/* Connection line styling */
.react-flow__connection-path {
  stroke: var(--node-edge) !important;
  stroke-width: 2px !important;
  stroke-dasharray: 5 3 !important;
}

/* Edge styling */
.react-flow__edge-path {
  stroke: var(--node-edge) !important;
  stroke-width: 2px !important;
}
```

### Theme Toggle Component

**File:** `frontend/src/components/ThemeToggle.jsx`

```jsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme");
      if (stored) return stored === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="h-8 w-8 border rounded-md hover:bg-gray-100 dark:hover:bg-orange-500/20 transition-all"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-orange-400" />
      ) : (
        <Moon className="h-4 w-4 text-indigo-600" />
      )}
    </Button>
  );
};

export default ThemeToggle;
```

### Custom Edge Component

**File:** `frontend/src/components/CustomEdge.jsx`

```jsx
import React from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
} from "@xyflow/react";
import { X } from "lucide-react";

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const { setEdges } = useReactFlow();

  const onEdgeClick = () => {
    setEdges((edges) => edges.filter((edge) => edge.id !== id));
  };

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          strokeDasharray: "5,5",
          stroke: "var(--node-edge)",
          strokeWidth: 2,
          ...style,
        }}
      />
      <EdgeLabelRenderer>
        <div
          className="button-edge__label nodrag nopan"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
          }}
        >
          <button
            className="w-4 h-4 flex items-center justify-center bg-[var(--node-bg)] rounded-full border border-[var(--node-accent)] text-[var(--node-accent)] hover:bg-red-500 hover:border-red-500 hover:text-white transition-colors shadow-sm cursor-pointer"
            onClick={onEdgeClick}
          >
            <X className="size-2.5" strokeWidth={2} />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
```

### Topbar with Search

**File:** `frontend/src/components/Topbar.jsx`

```jsx
import { useState } from "react";
import { nodeConfig } from "@/config/nodeConfigs";
import { Button } from "./ui/button";
import SubmitButton from "./Submit";
import ThemeToggle from "./ThemeToggle";
import { Search } from "lucide-react";

const Topbar = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNodeConfig = nodeConfig.filter((cfg) =>
    cfg.label.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="bg-neutral-50 dark:bg-neutral-900 w-full h-36 border shadow rounded-b-lg flex flex-col justify-center p-3">
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-orange-400" />
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-2 h-8 w-44 md:w-80 text-sm border dark:bg-neutral-800 dark:text-orange-50 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <SubmitButton />
          </div>
        </div>

        <div className="flex flex-col gap-2 overflow-scroll hide-scrollbar">
          <div className="flex gap-3">
            {filteredNodeConfig.map((cfg) => (
              <Button
                key={cfg.type}
                variant="outline"
                className="h-20 w-22 flex flex-col gap-2 hover:border-indigo-600 hover:bg-indigo-50 dark:hover:border-orange-500 dark:hover:bg-orange-500/10"
                draggable
                onDragStart={(event) =>
                  event.dataTransfer.setData("application/reactflow", cfg.type)
                }
              >
                <cfg.icon className="w-5 h-5 text-indigo-600 dark:text-orange-400" />
                <span>{cfg.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
```

### Design Features

| Feature | Light Mode | Dark Mode |
|---------|------------|-----------|
| Primary Accent | Indigo (#6366f1) | Orange (#f97316) |
| Background | White | Stone/Neutral dark |
| Node Headers | Indigo tint | Orange tint |
| Handles | Indigo circles | Orange circles |
| Edges | Dashed indigo | Dashed orange |

---

## Part 3: Text Node Logic

The Text node implements two key features:
1. **Dynamic resizing** based on content
2. **Variable detection** with `{{ variable }}` syntax

### Variable Input Component

**File:** `frontend/src/components/VariableInput.jsx`

This is the core component that handles variable detection and auto-completion:

```jsx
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
  const lastSentValueRef = useRef(null);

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

  // Store the variable prefix in a ref
  const variablePrefix = existingVariables.map((v) => v.full).join("");
  variablePrefixRef.current = variablePrefix;

  // Sync local text state with external value changes
  useEffect(() => {
    const extractedText = getTextFromValue(value);
    const isSameAsWeSent = lastSentValueRef.current === value;

    if (!isSameAsWeSent) {
      setLocalTextValue(extractedText);
      lastSentValueRef.current = null;
    }
  }, [value]);

  // Get available node variables for suggestions
  const allNodeVariables = getAllNodeVariables();
  const availableNodeVariables = allNodeVariables.filter((item) => {
    const isNotCurrentNode = item.nodeId !== id;
    const hasVariable = !!item.variable;
    return isNotCurrentNode && hasVariable;
  });

  // Check for {{ at cursor position to show suggestions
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
    const lastBraceIndex = textBeforeCursor.lastIndexOf("{{");

    if (lastBraceIndex !== -1) {
      const beforeBraces = textBeforeCursor.substring(0, lastBraceIndex);
      const afterCursor = localTextValue.substring(cursorPosition);

      const variableText = existingVariables.map((v) => v.full).join("");
      const newValue =
        variableText + beforeBraces + `{{${nodeName}}}` + afterCursor;

      const newLocalText = beforeBraces + afterCursor;

      setLocalTextValue(newLocalText);
      lastSentValueRef.current = newValue;
      onChange(newValue);
      setShowSuggestions(false);
    }
  };

  const removeVariable = (variableToRemove) => {
    const newValue = (value || "").replace(variableToRemove.full, "");
    onChange(newValue);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "20px";
      const scrollHeight = inputRef.current.scrollHeight;
      inputRef.current.style.height = Math.max(20, scrollHeight) + "px";
    }
  }, [localTextValue]);

  return (
    <div className="space-y-2 w-full">
      <div className="relative mt-1 w-full">
        <div className="w-full flex flex-col justify-start items-start gap-1">
          <label className="text-xs font-medium text-[var(--node-label)] text-left">
            {label}
          </label>

          {/* Custom input field with inline badges */}
          <div
            className="relative w-full border border-[var(--node-input-border)] rounded px-2 py-1.5 text-xs bg-[var(--node-input-bg)] flex items-center gap-1"
            style={{ minHeight: "32px", flexWrap: "wrap" }}
          >
            {/* Render existing variables as inline badges */}
            {existingVariables.map((variable, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs bg-[var(--node-badge-bg)] text-[var(--node-badge-text)]"
              >
                {variable.name}
                <button
                  onClick={() => removeVariable(variable)}
                  className="hover:bg-[var(--node-badge-hover)] rounded-full p-0.5 ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {/* Auto-resizing textarea */}
            <textarea
              ref={inputRef}
              value={localTextValue}
              onChange={handleInputChange}
              placeholder={existingVariables.length === 0 ? placeholder : ""}
              className="nodrag outline-0 border-0 bg-transparent text-xs text-[var(--node-text)] flex-1 min-w-[40px] resize-none overflow-hidden"
              style={{ height: "20px", lineHeight: "20px", padding: 0 }}
              rows={1}
            />
          </div>
        </div>

        {/* Variable suggestions dropdown */}
        {showSuggestions && (
          <div className="absolute top-full left-0 w-full min-w-[180px] bg-white dark:bg-neutral-800 border rounded-md shadow-lg z-50 mt-1">
            <Command>
              <CommandInput placeholder="Search nodes..." className="h-8 text-xs" />
              <CommandList>
                <CommandEmpty className="text-xs p-2">
                  No available variables found.
                </CommandEmpty>
                <CommandGroup>
                  {availableNodeVariables.map((item) => {
                    const nodeTypeConfig = nodeConfig.find(
                      (config) => config.type === item.nodeType
                    );
                    const Icon = nodeTypeConfig?.icon;

                    return (
                      <CommandItem
                        key={item.nodeId}
                        onSelect={() => handleNodeSelect(item.variable.name)}
                        className="text-xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {Icon && <Icon className="size-3" />}
                          <span className="font-medium">{item.variable.name}</span>
                          <span className="text-[10px] uppercase">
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
```

### Text Node Implementation

**File:** `frontend/src/nodes/all-nodes/TextNode.jsx`

```jsx
import React from "react";
import { useNodeField } from "@/hooks/useNodeField";
import { VariableField } from "@/components/FormField";

export default function TextNode({ id, data }) {
  const [textContent, handleTextChange] = useNodeField(id, data, "textContent");

  return (
    <div className="space-y-3 w-full">
      <VariableField
        id={id}
        value={textContent}
        onChange={handleTextChange}
        placeholder="Type '{{' to utilize variables"
        label="Text Content"
      />
    </div>
  );
}
```

### Zustand Store - Variable Management

**File:** `frontend/src/zustand/store.js` (relevant portion)

```javascript
getAllNodeVariables: () => {
  const state = get();
  const variables = [];

  state.nodes.forEach((node) => {
    // For text nodes, include extracted variables
    if (node.type === "text" && node.data.extractedVars) {
      node.data.extractedVars.forEach((varName) => {
        variables.push({
          nodeId: node.id,
          nodeType: node.type,
          variable: {
            name: varName,
            type: "text",
            id: `${node.id}-${varName}`,
          },
        });
      });
    }

    // For other nodes, include regular variables
    if (node.data.variables) {
      node.data.variables.forEach((variable) => {
        variables.push({
          nodeId: node.id,
          nodeType: node.type,
          variable: variable,
        });
      });
    }
  });

  return variables.filter((item) => item.variable);
},
```

### Key Features

1. **Dynamic Textarea Resize**: The textarea automatically adjusts its height based on content
2. **Variable Detection**: Typing `{{` triggers the autocomplete dropdown
3. **Variable Badges**: Selected variables appear as removable badges
4. **Cross-Node References**: Variables from other nodes can be referenced
5. **Searchable Dropdown**: Command component provides searchable variable suggestions

---

## Part 4: Backend Integration

The backend integration connects the React frontend with a Python/FastAPI backend to analyze pipeline structure.

### Frontend Submit Function

**File:** `frontend/src/lib/submitPipeline.js`

```javascript
import useStore from "@/zustand/store";

const submitPipeline = async (onSuccess, onError) => {
  const { nodes, edges } = useStore.getState();

  try {
    // Prepare the pipeline data
    const pipelineData = {
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.type,
        data: node.data,
        position: node.position,
      })),
      edges: edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle,
        targetHandle: edge.targetHandle,
      })),
    };

    // Create form data
    const formData = new FormData();
    formData.append("pipeline", JSON.stringify(pipelineData));

    // Send to backend
    const response = await fetch("http://localhost:8000/pipelines/parse", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    // Call success callback with results
    if (onSuccess) {
      onSuccess(result);
    }

    return result;
  } catch (error) {
    console.error("Error submitting pipeline:", error);

    if (onError) {
      onError(error);
    }

    throw error;
  }
};

export default submitPipeline;
```

### Submit Button Component

**File:** `frontend/src/components/Submit.jsx`

```jsx
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import submitPipeline from "@/lib/submitPipeline";
import PipelineResultsDialog from "./PipelineDialog";

const SubmitButton = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      await submitPipeline(
        (data) => {
          setResults(data);
          setShowResults(true);
        },
        (err) => {
          setError(err.message);
        },
      );
    } catch (error) {
      console.error("Submission failed:", error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col items-end gap-2">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="h-8 bg-indigo-600 hover:bg-indigo-700 dark:bg-orange-500 dark:hover:bg-orange-600 text-white px-4 rounded-md flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="hidden md:inline">Processing...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span className="hidden md:inline">Submit Pipeline</span>
            </>
          )}
        </Button>

        {error && (
          <Alert className="border-red-200 bg-red-50 max-w-sm">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800 text-sm">
              Failed to submit: {error}
            </AlertDescription>
          </Alert>
        )}
      </div>

      <PipelineResultsDialog
        isOpen={showResults}
        onClose={() => setShowResults(false)}
        results={results}
      />
    </>
  );
};

export default SubmitButton;
```

### Results Dialog Component

**File:** `frontend/src/components/PipelineDialog.jsx`

```jsx
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, GitBranch, Package } from "lucide-react";

const PipelineResultsDialog = ({ isOpen, onClose, results }) => {
  if (!results) return null;

  const { num_nodes, num_edges, is_dag } = results;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-neutral-900">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Pipeline Analysis Results
          </DialogTitle>
          <DialogDescription>
            Analysis of your pipeline structure and validation
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Statistics Section */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <Package className="w-4 h-4" />
                <span className="text-sm font-medium">Nodes</span>
              </div>
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                {num_nodes}
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                <GitBranch className="w-4 h-4" />
                <span className="text-sm font-medium">Edges</span>
              </div>
              <div className="text-2xl font-bold text-purple-900 dark:text-purple-100 mt-1">
                {num_edges}
              </div>
            </div>
          </div>

          {/* DAG Validation Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-sm">Graph Structure Validation</h3>
              <Badge className={is_dag ? "bg-green-600" : "bg-red-600"}>
                {is_dag ? "Valid DAG" : "Invalid"}
              </Badge>
            </div>

            {is_dag ? (
              <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
                <AlertDescription className="text-green-800 dark:text-green-200">
                  <div className="font-medium">Valid Directed Acyclic Graph (DAG)</div>
                  <div className="text-sm opacity-90">
                    Your pipeline has no cycles and is ready for execution.
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20">
                <AlertDescription className="text-red-800 dark:text-red-200">
                  <div className="font-medium">Contains Cycles (Not a DAG)</div>
                  <div className="text-sm opacity-90">
                    Your pipeline contains circular dependencies.
                  </div>
                  <ul className="list-disc list-inside text-sm mt-2">
                    <li>Infinite loops during execution</li>
                    <li>Stack overflow errors</li>
                    <li>Unpredictable behavior</li>
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Summary Section */}
          <div className="bg-gray-50 dark:bg-neutral-800/50 rounded-lg p-3 border">
            <h4 className="font-medium text-sm mb-2">Summary</h4>
            <div className="text-sm space-y-1">
              <div>
                Pipeline contains <strong>{num_nodes}</strong> nodes connected by{" "}
                <strong>{num_edges}</strong> edges
              </div>
              <div className={is_dag ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
                Status: {is_dag ? "Ready for deployment" : "Requires fixes"}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={onClose} className="bg-red-600 hover:bg-red-700 text-white">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PipelineResultsDialog;
```

### Backend Implementation

**File:** `backend/main.py`

```python
from fastapi import FastAPI, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import json
from collections import defaultdict, deque
from typing import Dict, List, Any

app = FastAPI()

# Add CORS middleware to allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def is_dag(nodes: List[Dict], edges: List[Dict]) -> bool:
    """
    Check if the graph formed by nodes and edges is a Directed Acyclic Graph (DAG).
    Uses Kahn's algorithm (topological sorting) to detect cycles.
    """
    if not nodes:
        return True
    
    # Create adjacency list and in-degree count
    graph = defaultdict(list)
    in_degree = defaultdict(int)
    
    # Initialize all nodes with 0 in-degree
    node_ids = {node['id'] for node in nodes}
    for node_id in node_ids:
        in_degree[node_id] = 0
    
    # Build graph and calculate in-degrees
    for edge in edges:
        source = edge['source']
        target = edge['target']
        
        # Validate that edge endpoints exist in nodes
        if source not in node_ids or target not in node_ids:
            continue
            
        graph[source].append(target)
        in_degree[target] += 1
    
    # Kahn's algorithm
    queue = deque()
    
    # Add all nodes with 0 in-degree to queue
    for node_id in node_ids:
        if in_degree[node_id] == 0:
            queue.append(node_id)
    
    processed_count = 0
    
    while queue:
        current = queue.popleft()
        processed_count += 1
        
        # Reduce in-degree for all neighbors
        for neighbor in graph[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)
    
    # If we processed all nodes, it's a DAG
    return processed_count == len(node_ids)

@app.get('/')
def read_root():
    return {'Ping': 'Pong'}

@app.post('/pipelines/parse')
def parse_pipeline(pipeline: str = Form(...)):
    """
    Parse a pipeline and return statistics about nodes, edges, and DAG validation.
    
    Returns:
        {
            "num_nodes": int,
            "num_edges": int,
            "is_dag": bool
        }
    """
    try:
        # Parse the JSON pipeline data
        pipeline_data = json.loads(pipeline)
        
        nodes = pipeline_data.get('nodes', [])
        edges = pipeline_data.get('edges', [])
        
        # Calculate statistics
        num_nodes = len(nodes)
        num_edges = len(edges)
        
        # Check if it's a DAG
        is_valid_dag = is_dag(nodes, edges)
        
        # Return results
        result = {
            'num_nodes': num_nodes,
            'num_edges': num_edges,
            'is_dag': is_valid_dag
        }
        
        return result
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON in pipeline data")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### DAG Detection Algorithm

The backend uses **Kahn's Algorithm** for topological sorting to detect cycles:

1. **Build the graph**: Create an adjacency list from edges
2. **Calculate in-degrees**: Count incoming edges for each node
3. **Process nodes**: Start with nodes that have no incoming edges (in-degree = 0)
4. **Remove edges**: For each processed node, reduce in-degree of its neighbors
5. **Detect cycles**: If all nodes are processed, it's a DAG; otherwise, cycles exist

```
Algorithm Complexity:
- Time: O(V + E) where V = nodes, E = edges
- Space: O(V + E)
```

---

## Summary

This implementation successfully completes all four parts of the VectorShift Frontend Technical Assessment:

### Part 1: Node Abstraction ✅

- Created a **configuration-driven architecture** with `nodeConfigs.js` as the single source of truth
- Built a **universal `NodeWrapper`** component that handles all shared functionality
- Developed **reusable hooks** (`useNodeField`, `useNodeVariable`) for state management
- Created **reusable form components** (`TextInput`, `SelectField`, `VariableField`)
- Demonstrated flexibility with **5 new custom nodes**:
  - Calculate (Math operations)
  - Conditional (If/Else logic)
  - Counter (Numeric tracking)
  - DateTime (Date manipulation)
  - TextJoin (String concatenation)

### Part 2: Styling ✅

- Implemented a **comprehensive theming system** with CSS custom properties
- Created **light mode** (Indigo accent) and **dark mode** (Orange accent) themes
- Styled all components with **consistent design language**
- Added **theme persistence** using localStorage
- Created **custom edge styling** with delete buttons

### Part 3: Text Node Logic ✅

- Implemented **dynamic textarea resizing** based on content
- Built **variable detection** with `{{ }}` syntax
- Created **autocomplete dropdown** showing available variables from other nodes
- Added **variable badges** that can be removed
- Variables are **rendered inline** with the text input

### Part 4: Backend Integration ✅

- Created `submitPipeline.js` to **send nodes and edges** to the backend
- Built **FastAPI endpoint** `/pipelines/parse` that:
  - Counts nodes and edges
  - Validates DAG structure using Kahn's algorithm
  - Returns `{num_nodes, num_edges, is_dag}`
- Implemented **user-friendly dialog** displaying results with:
  - Visual statistics cards
  - DAG validation status with explanations
  - Summary section

### Technologies Used

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, React Flow, Zustand, Tailwind CSS, shadcn/ui |
| Backend | Python, FastAPI, uvicorn |
| State Management | Zustand with shallow selectors |
| Styling | CSS Custom Properties, Tailwind CSS v4 |
| Icons | Lucide React |

---

*Documentation generated for VectorShift Frontend Technical Assessment*
