"use client";

import { useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Node,
  type Edge,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const edgeStyle = { stroke: "#00E5FF", strokeWidth: 2 };

const initialNodes: Node[] = [
  { id: "1", position: { x: 250, y: 0 }, data: { label: "Start" }, type: "input", style: nodeStyle("start") },
  { id: "2", position: { x: 250, y: 100 }, data: { label: "Process" }, style: nodeStyle("process") },
  { id: "3", position: { x: 100, y: 200 }, data: { label: "Decision?" }, style: nodeStyle("decision") },
  { id: "4", position: { x: 400, y: 200 }, data: { label: "Database" }, style: nodeStyle("database") },
  { id: "5", position: { x: 250, y: 300 }, data: { label: "End" }, type: "output", style: nodeStyle("end") },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2", style: edgeStyle },
  { id: "e2-3", source: "2", target: "3", style: edgeStyle },
  { id: "e2-4", source: "2", target: "4", style: edgeStyle },
  { id: "e3-5", source: "3", target: "5", style: edgeStyle },
  { id: "e4-5", source: "4", target: "5", style: edgeStyle },
];

function nodeStyle(type: string) {
  const base = {
    background: "#0F1F3D",
    color: "#E8F4FD",
    border: "1px solid #00E5FF",
    borderRadius: "6px",
    fontFamily: "Fira Code, monospace",
    fontSize: "12px",
    padding: "10px 16px",
  };
  if (type === "decision") {
    return { ...base, borderRadius: "0", transform: "rotate(0deg)" };
  }
  if (type === "database") {
    return { ...base, borderStyle: "dashed" };
  }
  return base;
}

const nodeTypes = ["start", "end", "decision", "process", "database"] as const;

export function DiagramEditor() {
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedType, setSelectedType] = useState<string>("process");

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, style: edgeStyle }, eds)),
    [setEdges]
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border bg-surface px-4 py-3">
        <span className="font-mono text-xs text-muted">NODE TYPE:</span>
        {nodeTypes.map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`rounded-card border px-3 py-1 font-mono text-xs capitalize transition-all ${
              selectedType === type
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted hover:border-accent"
            }`}
          >
            {type}
          </button>
        ))}
      </div>
      <div className="flex-1" style={{ minHeight: "500px" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          style={{ background: "#0A1628" }}
        >
          <Background variant={BackgroundVariant.Lines} gap={40} color="#1A2F4A" />
          <Controls
            style={{ background: "#0F1F3D", border: "1px solid #1A2F4A", borderRadius: "6px" }}
          />
          <MiniMap
            nodeColor="#00E5FF"
            maskColor="rgba(10, 22, 40, 0.8)"
            style={{ background: "#0F1F3D", border: "1px solid #1A2F4A", borderRadius: "6px" }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
