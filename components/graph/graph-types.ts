import { AttendeeNode } from "@/components/graph/AttendeeNode";
import { ClusterNode } from "@/components/graph/ClusterNode";
import { ClosestPointEdge } from "@/components/graph/ClosestPointEdge";
import { BUBBLE_HANDLE_ID } from "@/lib/graph/constants";
import type { EdgeTypes, NodeTypes } from "@xyflow/react";

export const CONNECTION_STROKE = "#059669";

export const graphNodeTypes: NodeTypes = {
  attendee: AttendeeNode,
  cluster: ClusterNode,
};

export const graphEdgeTypes: EdgeTypes = {
  closest: ClosestPointEdge,
};

export const metEdgeDefaults = {
  type: "closest" as const,
  sourceHandle: BUBBLE_HANDLE_ID,
  targetHandle: BUBBLE_HANDLE_ID,
  animated: true,
  style: { stroke: CONNECTION_STROKE, strokeWidth: 2.5 },
};

export const previewEdgeDefaults = {
  type: "closest" as const,
  sourceHandle: BUBBLE_HANDLE_ID,
  targetHandle: BUBBLE_HANDLE_ID,
  animated: true,
  style: {
    stroke: CONNECTION_STROKE,
    strokeWidth: 2,
    strokeDasharray: "6 4",
    opacity: 0.55,
  },
};
