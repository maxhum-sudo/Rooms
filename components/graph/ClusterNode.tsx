import { memo } from "react";
import type { NodeProps } from "@xyflow/react";

export type ClusterNodeData = {
  label: string;
  width: number;
  height: number;
  fill: string;
  border: string;
  labelColor: string;
};

function ClusterNodeComponent({ data }: NodeProps) {
  const d = data as ClusterNodeData;

  return (
    <div
      className="pointer-events-none relative rounded-[999px] border-2 border-dashed"
      style={{
        width: d.width,
        height: d.height,
        background: d.fill,
        borderColor: d.border,
      }}
    >
      <span
        className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide"
        style={{ color: d.labelColor }}
      >
        {d.label}
      </span>
    </div>
  );
}

export const ClusterNode = memo(ClusterNodeComponent);
