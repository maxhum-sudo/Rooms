"use client";

import { useCallback, useMemo } from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import { VoiceNotesInput } from "@/components/voice/VoiceNotesInput";
import { getBubbleAnchor } from "@/lib/graph/constants";
import { avatarColor, initials } from "@/lib/utils";
import type { AttendeeNodeData } from "@/components/graph/AttendeeNode";

type Props = {
  nodeId: string;
  name: string;
  title?: string | null;
  company?: string | null;
  met: boolean;
  notes: string;
  onMetChange: (met: boolean) => void;
  onNotesChange: (notes: string) => void;
  onClose: () => void;
  onSave: () => void;
  isDemo?: boolean;
};

export function ConnectionPopover({
  nodeId,
  name,
  title,
  company,
  met,
  notes,
  onMetChange,
  onNotesChange,
  onClose,
  onSave,
  isDemo,
}: Props) {
  const { flowToScreenPosition } = useReactFlow();
  const transform = useStore((s) => s.transform);
  const node = useStore(useCallback((s) => s.nodeLookup.get(nodeId), [nodeId]));
  const colors = avatarColor(name);

  const layout = useMemo(() => {
    if (!node) return null;

    const data = node.data as AttendeeNodeData;
    const topAnchor = getBubbleAnchor(node.position, data.isSelf, "top");
    const bottomAnchor = getBubbleAnchor(node.position, data.isSelf, "bottom");
    const topScreen = flowToScreenPosition(topAnchor);
    const bottomScreen = flowToScreenPosition(bottomAnchor);

    const showAbove = topScreen.y > 240;

    return showAbove
      ? {
          left: topScreen.x,
          top: topScreen.y - 10,
          placement: "above" as const,
        }
      : {
          left: bottomScreen.x,
          top: bottomScreen.y + 10,
          placement: "below" as const,
        };
  }, [node, transform, flowToScreenPosition, nodeId]);

  if (!node || !layout) return null;

  return (
    <div
      className="pointer-events-auto absolute z-50 w-[248px]"
      style={{
        left: layout.left,
        top: layout.top,
        transform:
          layout.placement === "above"
            ? "translate(-50%, -100%)"
            : "translate(-50%, 0)",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative rounded-xl border border-[var(--surface-border)] bg-white p-3 shadow-[var(--shadow-lg)]">
        {layout.placement === "above" ? (
          <div
            className="absolute left-1/2 -bottom-[7px] h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[var(--surface-border)] bg-white"
            aria-hidden
          />
        ) : (
          <div
            className="absolute left-1/2 -top-[7px] h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-[var(--surface-border)] bg-white"
            aria-hidden
          />
        )}

        <div className="mb-3 flex items-start gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
            style={{ background: colors.bg, color: colors.text }}
          >
            {initials(name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {name}
            </p>
            {(title || company) && (
              <p className="truncate text-xs text-[var(--muted)]">
                {[title, company].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md px-1.5 py-0.5 text-sm text-[var(--muted)] hover:bg-slate-100 hover:text-[var(--foreground)]"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-[var(--foreground)]">
            Did you meet?
          </p>
          <button
            type="button"
            onClick={() => onMetChange(true)}
            className={`w-full rounded-lg border px-2 py-2 text-xs font-medium transition-all ${
              met
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : "border-[var(--surface-border)] bg-white hover:border-indigo-200"
            }`}
          >
            Yes ✓
          </button>
        </div>

        {met && (
          <div className="mt-3">
            <p className="mb-1.5 text-xs font-medium text-[var(--foreground)]">
              Notes
            </p>
            <VoiceNotesInput
              value={notes}
              onChange={onNotesChange}
              compact
            />
          </div>
        )}

        <button
          type="button"
          onClick={onSave}
          className="btn-primary mt-3 w-full py-2 text-xs"
        >
          {isDemo ? "Save (demo)" : "Save"}
        </button>
      </div>
    </div>
  );
}
