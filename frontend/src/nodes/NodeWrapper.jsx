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
    <div className="w-[220px] relative bg-(--node-bg) border border-(--node-border) rounded-md">
      {/* Header Section with background */}
      <div className="px-3 pt-3 pb-2 bg-(--node-header-bg) border-b border-(--node-header-border) rounded-t-md">
        {/* Title Row - Icon, Label, Close Button */}
        <div className="flex items-start justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <config.icon className="size-4 text-(--node-title)" />
            <h3 className="text-sm font-semibold text-(--node-title)">
              {config.label}
            </h3>
          </div>
          <button
            className="w-4 h-4 flex items-center justify-center border border-(--node-border) rounded-full text-(--node-btn-text) hover:text-white hover:bg-red-500 hover:border-red-500 transition-colors bg-(--node-bg) cursor-pointer"
            onClick={() => deleteElements({ nodes: [{ id }] })}
          >
            <X className="size-2.5" strokeWidth={2} />
          </button>
        </div>

        {/* Description - Left aligned */}
        <p className="text-xs text-(--node-description) leading-relaxed text-left">
          {config.description}
        </p>
      </div>

      {/* Variable Name Input */}
      <div className="px-3 pt-3 pb-2">
        <input
          type="text"
          className="nodrag w-full text-center border border-(--node-header-border) outline-none bg-(--node-header-bg) py-2 px-2 rounded text-xs font-medium text-(--node-text) focus:border-(--node-input-focus) transition-colors"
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
