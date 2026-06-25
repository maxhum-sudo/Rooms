import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn, firstName, initials } from "@/lib/utils";
import { BUBBLE_HANDLE_ID, getNodeDimensions } from "@/lib/graph/constants";
import { getIndustryStyle, type IndustryKey } from "@/lib/graph/industry";

export type AttendeeNodeData = {
  name: string;
  title?: string | null;
  company?: string | null;
  industry?: IndustryKey;
  isSelf?: boolean;
  selected?: boolean;
  connected?: boolean;
};

const handleStyle = (bubbleSize: number, width: number): CSSProperties => ({
  left: width / 2,
  top: bubbleSize / 2,
  transform: "translate(-50%, -50%)",
  opacity: 0,
  width: 8,
  height: 8,
  minWidth: 8,
  minHeight: 8,
  border: "none",
  background: "transparent",
});

function AttendeeNodeComponent({ data }: NodeProps) {
  const d = data as AttendeeNodeData;
  const { width, bubbleSize } = getNodeDimensions(d.isSelf);
  const industry = d.industry ? getIndustryStyle(d.industry) : null;
  const displayName = d.isSelf ? "You" : firstName(d.name);
  const handles = handleStyle(bubbleSize, width);

  const bubbleStyle = d.isSelf
    ? {
        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        color: "#fff",
        borderColor: "#6366f1",
      }
    : industry
      ? {
          background: industry.bubbleBg,
          color: industry.bubbleText,
          borderColor: industry.clusterBorder,
        }
      : {
          background: "#eef2ff",
          color: "#4338ca",
          borderColor: "#c7d2fe",
        };

  return (
    <div className="relative flex flex-col items-center" style={{ width }}>
      <Handle
        type="source"
        id={BUBBLE_HANDLE_ID}
        position={Position.Top}
        style={handles}
      />
      <Handle
        type="target"
        id={BUBBLE_HANDLE_ID}
        position={Position.Top}
        style={handles}
      />
      <div
        className={cn(
          "flex shrink-0 cursor-pointer items-center justify-center rounded-full border-2 text-xs font-bold shadow-[var(--shadow-md)] transition-all",
          d.isSelf && "shadow-[var(--shadow-lg)] ring-4 ring-[#c7d2fe]/60",
          d.selected && !d.isSelf && "scale-110 ring-4 ring-[#a5b4fc]/70"
        )}
        style={{
          width: bubbleSize,
          height: bubbleSize,
          ...bubbleStyle,
        }}
      >
        {initials(d.name)}
      </div>
      <div className="mt-1.5 w-full text-center leading-tight">
        <p className="flex items-center justify-center gap-0.5 text-[11px] font-semibold text-[var(--foreground)]">
          <span className="truncate">{displayName}</span>
          {d.connected && !d.isSelf && (
            <span
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[var(--success-soft)] text-[9px] font-bold text-[var(--success)]"
              aria-label="Connected"
            >
              ✓
            </span>
          )}
        </p>
        {d.company && (
          <p className="truncate text-[10px] text-[var(--muted)]">{d.company}</p>
        )}
      </div>
    </div>
  );
}

export const AttendeeNode = memo(AttendeeNodeComponent);
