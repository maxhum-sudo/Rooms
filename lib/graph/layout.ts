import dagre from "dagre";
import type { Node, Edge } from "@xyflow/react";
import { getNodeDimensions, NODE_WIDTH } from "@/lib/graph/constants";
import {
  getIndustryStyle,
  inferIndustry,
  type IndustryKey,
} from "@/lib/graph/industry";
import type { AttendeeNodeData } from "@/components/graph/AttendeeNode";

const DAGRE_NODE_WIDTH = 180;
const DAGRE_NODE_HEIGHT = 80;

export function layoutGraph(
  nodes: Node[],
  edges: Edge[],
  direction: "TB" | "LR" = "TB"
): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 60, ranksep: 80 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: DAGRE_NODE_WIDTH, height: DAGRE_NODE_HEIGHT });
  });
  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - DAGRE_NODE_WIDTH / 2,
        y: pos.y - DAGRE_NODE_HEIGHT / 2,
      },
    };
  });
}

export function radialLayout(
  nodes: Node[],
  centerId?: string,
  radius = 280
): Node[] {
  const center = centerId ?? nodes[0]?.id;
  const others = nodes.filter((n) => n.id !== center);
  const centerNode = nodes.find((n) => n.id === center);

  const positioned: Node[] = [];
  if (centerNode) {
    positioned.push({
      ...centerNode,
      position: { x: 0, y: 0 },
    });
  }

  others.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / others.length - Math.PI / 2;
    positioned.push({
      ...node,
      position: {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      },
    });
  });

  return positioned;
}

function resolveIndustry(data: AttendeeNodeData): IndustryKey {
  return data.industry ?? inferIndustry(data.title, data.company);
}

export function clusterLayout(nodes: Node[], centerId: string): Node[] {
  const centerNode = nodes.find((n) => n.id === centerId);
  const others = nodes.filter((n) => n.id !== centerId);

  const groups = new Map<IndustryKey, Node[]>();
  for (const node of others) {
    const key = resolveIndustry(node.data as AttendeeNodeData);
    const list = groups.get(key) ?? [];
    list.push(node);
    groups.set(key, list);
  }

  const clusterKeys = [...groups.keys()].sort(
    (a, b) => groups.get(b)!.length - groups.get(a)!.length
  );

  const clusterNodes: Node[] = [];
  const attendeeNodes: Node[] = [];
  const CLUSTER_ORBIT = 300;

  if (centerNode) {
    const centerData = centerNode.data as AttendeeNodeData;
    const centerDims = getNodeDimensions(true);
    attendeeNodes.push({
      ...centerNode,
      position: {
        x: -centerDims.width / 2,
        y: -centerDims.bubbleSize / 2,
      },
      data: {
        ...centerData,
        industry: resolveIndustry(centerData),
      },
      width: centerDims.width,
      height: centerDims.height,
      zIndex: 10,
    });
  }

  clusterKeys.forEach((key, clusterIndex) => {
    const members = groups.get(key)!;
    const industry = getIndustryStyle(key);
    const clusterAngle =
      (2 * Math.PI * clusterIndex) / clusterKeys.length - Math.PI / 2;
    const cx = Math.cos(clusterAngle) * CLUSTER_ORBIT;
    const cy = Math.sin(clusterAngle) * CLUSTER_ORBIT;

    const intraRadius = Math.max(56, 36 + members.length * 16);
    const memberDims = getNodeDimensions(false);
    const clusterSize = intraRadius * 2 + memberDims.width + 80;

    clusterNodes.push({
      id: `cluster-${key}`,
      type: "cluster",
      position: {
        x: cx - clusterSize / 2,
        y: cy - clusterSize / 2,
      },
      data: {
        label: industry.label,
        width: clusterSize,
        height: clusterSize,
        fill: industry.clusterFill,
        border: industry.clusterBorder,
        labelColor: industry.clusterLabel,
      },
      draggable: false,
      selectable: false,
      focusable: false,
      zIndex: 0,
    });

    members.forEach((node, i) => {
      const angle =
        members.length === 1
          ? 0
          : (2 * Math.PI * i) / members.length - Math.PI / 2;
      const data = node.data as AttendeeNodeData;
      attendeeNodes.push({
        ...node,
        position: {
          x: cx + Math.cos(angle) * intraRadius - NODE_WIDTH / 2,
          y: cy + Math.sin(angle) * intraRadius - memberDims.bubbleSize / 2,
        },
        data: {
          ...data,
          industry: key,
        },
        width: memberDims.width,
        height: memberDims.height,
        zIndex: 5,
      });
    });
  });

  return [...clusterNodes, ...attendeeNodes];
}

export function collectIndustries(
  nodes: Node[],
  centerId?: string
): IndustryKey[] {
  return nodes
    .filter((n) => n.type === "attendee" && n.id !== centerId)
    .map((n) => resolveIndustry(n.data as AttendeeNodeData));
}
