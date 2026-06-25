"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type NodeTypes,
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
import { clusterLayout, collectIndustries } from "@/lib/graph/layout";
import { inferIndustry } from "@/lib/graph/industry";
import {
  annotateAttendeeNodes,
  getConnectedNodeIds,
} from "@/lib/graph/edge-geometry";
import { upsertConnection } from "@/lib/actions/connections";
import type { Attendee, Connection } from "@/lib/db/schema";

const nodeTypes: NodeTypes = graphNodeTypes;
const edgeTypes = graphEdgeTypes;

type Props = {
  roomId: string;
  attendees: Attendee[];
  currentAttendeeId: string;
  connections: Connection[];
  mode: "personal" | "aggregate";
  readOnly?: boolean;
};

export function RoomGraph({
  roomId,
  attendees,
  currentAttendeeId,
  connections: initialConnections,
  mode,
  readOnly,
}: Props) {
  const [connections, setConnections] = useState(initialConnections);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftMet, setDraftMet] = useState(false);
  const [pending, startTransition] = useTransition();

  const baseNodes: Node[] = useMemo(
    () =>
      attendees.map((a) => ({
        id: a.id,
        type: "attendee",
        data: {
          name: a.name,
          title: a.title,
          company: a.company,
          industry: inferIndustry(a.title, a.company),
          isSelf: a.id === currentAttendeeId,
        },
        position: { x: 0, y: 0 },
      })),
    [attendees, currentAttendeeId]
  );

  const nodes = useMemo(
    () => clusterLayout(baseNodes, currentAttendeeId),
    [baseNodes, currentAttendeeId]
  );

  const industries = useMemo(
    () => collectIndustries(baseNodes, currentAttendeeId),
    [baseNodes, currentAttendeeId]
  );

  const visibleConnections = useMemo(() => {
    if (mode === "personal") {
      return connections.filter((c) => c.fromAttendeeId === currentAttendeeId);
    }
    return connections.filter((c) => c.met);
  }, [connections, mode, currentAttendeeId]);

  const connectedIds = useMemo(
    () =>
      getConnectedNodeIds(connections, {
        fromAttendeeId: mode === "personal" ? currentAttendeeId : undefined,
        excludeId: mode === "personal" ? currentAttendeeId : undefined,
      }),
    [connections, mode, currentAttendeeId]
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
    const saved = visibleConnections
      .filter((c) => c.met)
      .map((c) => ({
        id: c.id,
        source: c.fromAttendeeId,
        target: c.toAttendeeId,
        ...metEdgeDefaults,
        markerEnd: { type: MarkerType.ArrowClosed, color: CONNECTION_STROKE },
      }));

    if (
      selectedId &&
      draftMet &&
      mode === "personal" &&
      !readOnly &&
      !connections.some(
        (c) =>
          c.fromAttendeeId === currentAttendeeId &&
          c.toAttendeeId === selectedId &&
          c.met
      )
    ) {
      saved.push({
        id: `preview-${selectedId}`,
        source: currentAttendeeId,
        target: selectedId,
        ...previewEdgeDefaults,
        markerEnd: { type: MarkerType.ArrowClosed, color: CONNECTION_STROKE },
      });
    }

    return saved;
  }, [
    visibleConnections,
    selectedId,
    draftMet,
    mode,
    readOnly,
    connections,
    currentAttendeeId,
  ]);

  const selected = attendees.find((a) => a.id === selectedId);
  const conn = selectedId
    ? connections.find(
        (c) =>
          c.fromAttendeeId === currentAttendeeId &&
          c.toAttendeeId === selectedId
      )
    : undefined;

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (node.type !== "attendee") return;
      if (readOnly || mode === "aggregate") return;
      if (node.id === currentAttendeeId) return;
      const existing = connections.find(
        (c) =>
          c.fromAttendeeId === currentAttendeeId && c.toAttendeeId === node.id
      );
      setDraftMet(existing?.met ?? false);
      setSelectedId(node.id);
    },
    [readOnly, mode, currentAttendeeId, connections]
  );

  const handleSave = (_met: boolean, notes: string) => {
    if (!selectedId) return;
    const met = true;
    startTransition(async () => {
      await upsertConnection(roomId, currentAttendeeId, selectedId, met, notes);
      setConnections((prev) => {
        const idx = prev.findIndex(
          (c) =>
            c.fromAttendeeId === currentAttendeeId &&
            c.toAttendeeId === selectedId
        );
        const updated = {
          id: idx >= 0 ? prev[idx].id : crypto.randomUUID(),
          roomId,
          fromAttendeeId: currentAttendeeId,
          toAttendeeId: selectedId,
          met,
          notes,
          createdAt: new Date(),
        };
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = updated;
          return next;
        }
        return [...prev, updated];
      });
      setSelectedId(null);
    });
  };

  return (
    <div className="relative h-[calc(100vh-10rem)] min-h-[400px] w-full overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[var(--graph-bg)] shadow-[var(--shadow-md)]">
      {mode === "aggregate" && (
        <div className="absolute left-0 right-0 top-0 z-10 border-b border-violet-100 bg-violet-50/90 px-4 py-2 text-center text-xs font-medium text-violet-700 backdrop-blur-sm">
          Organizer view — all met connections across attendees
        </div>
      )}
      <ReactFlow
        nodes={displayNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={() => setSelectedId(null)}
        nodesFocusable={false}
        nodesDraggable={!readOnly}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.2}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--graph-dots)" gap={24} size={1.5} />
        <Controls />
        <MiniMap maskColor="rgb(255 255 255 / 0.75)" />
        {selected && selectedId && mode === "personal" && !readOnly && (
          <ConnectionPopoverControlled
            key={selectedId}
            nodeId={selectedId}
            name={selected.name}
            title={selected.title}
            company={selected.company}
            initialMet={conn?.met ?? false}
            initialNotes={conn?.notes ?? ""}
            onMetChange={setDraftMet}
            onClose={() => setSelectedId(null)}
            onSave={handleSave}
            pending={pending}
          />
        )}
      </ReactFlow>
      <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-[var(--surface-border)] bg-white/85 backdrop-blur-sm">
        <IndustryLegend industries={industries} />
      </div>
    </div>
  );
}

function ConnectionPopoverControlled({
  nodeId,
  name,
  title,
  company,
  initialMet,
  initialNotes,
  onMetChange: onMetChangeParent,
  onClose,
  onSave,
  pending,
}: {
  nodeId: string;
  name: string;
  title?: string | null;
  company?: string | null;
  initialMet: boolean;
  initialNotes: string;
  onMetChange: (met: boolean) => void;
  onClose: () => void;
  onSave: (met: boolean, notes: string) => void;
  pending: boolean;
}) {
  const [met, setMet] = useState(initialMet);
  const [notes, setNotes] = useState(initialNotes);

  const handleMetChange = (value: boolean) => {
    setMet(value);
    onMetChangeParent(value);
  };

  return (
    <ConnectionPopover
      nodeId={nodeId}
      name={name}
      title={title}
      company={company}
      met={met}
      notes={notes}
      onMetChange={handleMetChange}
      onNotesChange={setNotes}
      onClose={onClose}
      onSave={() => !pending && onSave(true, notes)}
    />
  );
}
