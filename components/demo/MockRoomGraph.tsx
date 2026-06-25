"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ConnectionPopover } from "@/components/graph/ConnectionPopover";
import { IndustryLegend } from "@/components/graph/IndustryLegend";
import {
  graphEdgeTypes,
  graphNodeTypes,
  metEdgeDefaults,
  previewEdgeDefaults,
  CONNECTION_STROKE,
} from "@/components/graph/graph-types";
import {
  MOCK_ATTENDEES,
  DEMO_CURRENT_USER_ID,
} from "@/lib/demo/mock-data";
import { clusterLayout, collectIndustries } from "@/lib/graph/layout";
import { inferIndustry } from "@/lib/graph/industry";
import {
  annotateAttendeeNodes,
  getConnectedNodeIds,
} from "@/lib/graph/edge-geometry";

export function MockRoomGraph() {
  const [connections, setConnections] = useState<
    Record<string, { met: boolean; notes: string }>
  >({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [met, setMet] = useState(false);
  const [notes, setNotes] = useState("");

  const baseNodes: Node[] = useMemo(
    () =>
      MOCK_ATTENDEES.map((a) => ({
        id: a.id,
        type: "attendee",
        data: {
          name: a.name,
          title: a.title,
          company: a.company,
          industry: inferIndustry(a.title, a.company),
          isSelf: a.id === DEMO_CURRENT_USER_ID,
        },
        position: { x: 0, y: 0 },
      })),
    []
  );

  const nodes = useMemo(
    () => clusterLayout(baseNodes, DEMO_CURRENT_USER_ID),
    [baseNodes]
  );

  const industries = useMemo(
    () => collectIndustries(baseNodes, DEMO_CURRENT_USER_ID),
    [baseNodes]
  );

  const connectionList = useMemo(
    () =>
      Object.entries(connections).map(([targetId, c]) => ({
        fromAttendeeId: DEMO_CURRENT_USER_ID,
        toAttendeeId: targetId,
        met: c.met,
      })),
    [connections]
  );

  const connectedIds = useMemo(
    () =>
      getConnectedNodeIds(connectionList, {
        fromAttendeeId: DEMO_CURRENT_USER_ID,
        excludeId: DEMO_CURRENT_USER_ID,
      }),
    [connectionList]
  );

  const displayNodes = useMemo(
    () =>
      annotateAttendeeNodes(nodes, {
        selectedId,
        connectedIds,
      }),
    [nodes, selectedId, connectedIds]
  );

  const edges: Edge[] = useMemo(() => {
    const saved = Object.entries(connections)
      .filter(([, c]) => c.met)
      .map(([targetId]) => ({
        id: `${DEMO_CURRENT_USER_ID}-${targetId}`,
        source: DEMO_CURRENT_USER_ID,
        target: targetId,
        ...metEdgeDefaults,
        markerEnd: { type: MarkerType.ArrowClosed, color: CONNECTION_STROKE },
      }));

    if (selectedId && met && !connections[selectedId]?.met) {
      saved.push({
        id: `preview-${selectedId}`,
        source: DEMO_CURRENT_USER_ID,
        target: selectedId,
        ...previewEdgeDefaults,
        markerEnd: { type: MarkerType.ArrowClosed, color: CONNECTION_STROKE },
      });
    }

    return saved;
  }, [connections, selectedId, met]);

  const selected = MOCK_ATTENDEES.find((a) => a.id === selectedId);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (node.type !== "attendee") return;
      if (node.id === DEMO_CURRENT_USER_ID) return;

      const existing = connections[node.id];
      setSelectedId(node.id);
      setMet(existing?.met ?? false);
      setNotes(existing?.notes ?? "");
    },
    [connections]
  );

  const onSave = () => {
    if (!selectedId) return;
    setConnections((prev) => ({
      ...prev,
      [selectedId]: { met: true, notes },
    }));
    setSelectedId(null);
  };

  return (
    <div className="relative h-[calc(100dvh-3.75rem)] min-h-[480px] w-full overflow-hidden border-y border-[var(--surface-border)] bg-[var(--graph-bg)]">
      <div className="absolute left-0 right-0 top-0 z-10 border-b border-indigo-100 bg-indigo-50/90 px-4 py-2.5 text-center text-xs font-medium text-indigo-600 backdrop-blur-sm">
        ✨ Interactive demo — tap a bubble to log a connection
      </div>
      <ReactFlow
        className="h-full w-full"
        nodes={displayNodes}
        edges={edges}
        nodeTypes={graphNodeTypes}
        edgeTypes={graphEdgeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={() => setSelectedId(null)}
        fitView
        fitViewOptions={{ padding: 0.35 }}
        minZoom={0.25}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesFocusable={false}
      >
        <Background color="var(--graph-dots)" gap={24} size={1.5} />
        <Controls />
        <MiniMap
          nodeColor={(n) =>
            n.id === DEMO_CURRENT_USER_ID ? "#6366f1" : "#c7d2fe"
          }
          maskColor="rgb(255 255 255 / 0.75)"
        />
        {selected && selectedId && (
          <ConnectionPopover
            nodeId={selectedId}
            name={selected.name}
            title={selected.title}
            company={selected.company}
            met={met}
            notes={notes}
            onMetChange={setMet}
            onNotesChange={setNotes}
            onClose={() => setSelectedId(null)}
            onSave={onSave}
            isDemo
          />
        )}
      </ReactFlow>
      <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-[var(--surface-border)] bg-white/85 backdrop-blur-sm">
        <IndustryLegend industries={industries} />
      </div>
    </div>
  );
}
