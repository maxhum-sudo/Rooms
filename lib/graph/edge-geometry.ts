import type { Node } from "@xyflow/react";
import { getBubbleRadius, getNodeDimensions } from "@/lib/graph/constants";
import type { AttendeeNodeData } from "@/components/graph/AttendeeNode";

type PositionedNode = {
  internals: { positionAbsolute: { x: number; y: number } };
  measured: { width?: number; height?: number };
  width?: number;
  height?: number;
  data?: unknown;
};

export function getBubbleCenter(node: PositionedNode) {
  const data = node.data as AttendeeNodeData | undefined;
  const { width, bubbleSize } = getNodeDimensions(data?.isSelf);
  const w = node.measured.width ?? node.width ?? width;
  return {
    x: node.internals.positionAbsolute.x + w / 2,
    y: node.internals.positionAbsolute.y + bubbleSize / 2,
  };
}

export function getBubbleEdgePoints(
  sourceNode: PositionedNode,
  targetNode: PositionedNode
) {
  const sourceData = sourceNode.data as AttendeeNodeData | undefined;
  const targetData = targetNode.data as AttendeeNodeData | undefined;
  const sourceCenter = getBubbleCenter(sourceNode);
  const targetCenter = getBubbleCenter(targetNode);
  const sourceRadius = getBubbleRadius(sourceData?.isSelf);
  const targetRadius = getBubbleRadius(targetData?.isSelf);

  return {
    source: circleEdgePoint(
      sourceCenter.x,
      sourceCenter.y,
      targetCenter.x,
      targetCenter.y,
      sourceRadius
    ),
    target: circleEdgePoint(
      targetCenter.x,
      targetCenter.y,
      sourceCenter.x,
      sourceCenter.y,
      targetRadius
    ),
  };
}

function circleEdgePoint(
  cx: number,
  cy: number,
  towardX: number,
  towardY: number,
  radius: number
) {
  const dx = towardX - cx;
  const dy = towardY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return { x: cx, y: cy };
  const scale = radius / dist;
  return { x: cx + dx * scale, y: cy + dy * scale };
}

export function getConnectedNodeIds(
  connections: { fromAttendeeId: string; toAttendeeId: string; met: boolean }[],
  options?: { fromAttendeeId?: string; excludeId?: string }
): Set<string> {
  const ids = new Set<string>();
  for (const c of connections) {
    if (!c.met) continue;
    if (options?.fromAttendeeId && c.fromAttendeeId !== options.fromAttendeeId) {
      continue;
    }
    if (c.fromAttendeeId !== options?.excludeId) ids.add(c.fromAttendeeId);
    if (c.toAttendeeId !== options?.excludeId) ids.add(c.toAttendeeId);
  }
  return ids;
}

export function annotateAttendeeNodes(
  nodes: Node[],
  options: {
    selectedId?: string | null;
    connectedIds: Set<string>;
  }
): Node[] {
  return nodes.map((n) => {
    if (n.type !== "attendee") return n;
    return {
      ...n,
      data: {
        ...n.data,
        selected: n.id === options.selectedId,
        connected: options.connectedIds.has(n.id),
      },
    };
  });
}
