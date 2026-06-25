"use client";

import { useCallback } from "react";
import {
  BaseEdge,
  getStraightPath,
  useInternalNode,
  useStore,
  type EdgeProps,
} from "@xyflow/react";
import { getBubbleEdgePoints } from "@/lib/graph/edge-geometry";

export function ClosestPointEdge({
  id,
  source,
  target,
  style,
  markerEnd,
}: EdgeProps) {
  const sourceInternal = useInternalNode(source);
  const targetInternal = useInternalNode(target);
  const sourceFromStore = useStore(
    useCallback((s) => s.nodeLookup.get(source), [source])
  );
  const targetFromStore = useStore(
    useCallback((s) => s.nodeLookup.get(target), [target])
  );

  const sourceNode = sourceInternal ?? sourceFromStore;
  const targetNode = targetInternal ?? targetFromStore;

  if (!sourceNode || !targetNode) return null;

  const { source: sourcePoint, target: targetPoint } = getBubbleEdgePoints(
    sourceNode,
    targetNode
  );

  const [path] = getStraightPath({
    sourceX: sourcePoint.x,
    sourceY: sourcePoint.y,
    targetX: targetPoint.x,
    targetY: targetPoint.y,
  });

  return <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} />;
}
