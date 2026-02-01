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
  {
    type: "text",
    label: "Text",
    description: "Create and manipulate text content",
    icon: FileText,
    component: TextNode,
    handles: [
      {
        type: "target",
        position: "left",
        id: "input_target",
      },
      {
        type: "source",
        position: "right", // Changed from input to output for clarity
        id: "output",
      },
    ],
    variables: [{ id: "text_var", name: "text_output", type: "text" }],
  },
  {
    type: "math",
    label: "Calculate",
    description: "Perform arithmetic operations on numbers",
    icon: Calculator,
    component: MathNode,

    handles: [
      { type: "target", position: "left", id: "input" },
      { type: "source", position: "right", id: "result" },
    ],
    variables: [{ id: "math_result", name: "calculation", type: "number" }],
  },
  {
    type: "text_join",
    label: "Merge",
    description: "Combine multiple text values into one",
    icon: Merge,
    component: TextJoinNode,
    handles: [
      { type: "target", position: "left", id: "input" },
      { type: "source", position: "right", id: "output" },
    ],
    variables: [{ id: "joined_text", name: "combined_text", type: "text" }],
  },
  {
    type: "if_else",
    label: "Conditional",
    description: "Create branching logic based on conditions",
    icon: Split,
    component: IfElseNode,
    handles: [
      { type: "target", position: "left", id: "input" },
      { type: "source", position: "right", id: "true", style: { top: "30%" } },
      { type: "source", position: "right", id: "false", style: { top: "70%" } },
    ],
    variables: [{ id: "condition_result", name: "is_true", type: "boolean" }],
  },
  {
    type: "counter",
    label: "Counter",
    description: "Track and modify numeric values",
    icon: Hash,
    component: CounterNode,
    handles: [
      { type: "target", position: "left", id: "input" },
      { type: "source", position: "right", id: "output" },
    ],
    variables: [{ id: "counter_value", name: "count", type: "number" }],
  },
  {
    type: "datetime",
    label: "Date/Time",
    description: "Format and manipulate date and time",
    icon: CalendarDays,
    component: DateTimeNode,
    handles: [
      { type: "target", position: "left", id: "input" },
      { type: "source", position: "right", id: "output" },
    ],
    variables: [
      { id: "datetime_result", name: "formatted_date", type: "text" },
    ],
  },
];
