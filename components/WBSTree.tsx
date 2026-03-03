"use client";

import { WBSNode } from "@/types/wbs";

interface Props {
  nodes: WBSNode[];
  onUpdate: (updatedNodes: WBSNode[]) => void;
}

function flatten(nodes: WBSNode[]): WBSNode[] {
  let result: WBSNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.children) {
      result = result.concat(flatten(node.children));
    }
  }
  return result;
}

function updateNode(
  nodes: WBSNode[],
  id: string,
  update: Partial<WBSNode>
): WBSNode[] {
  return nodes.map((node) => {
    if (node.id === id) {
      return { ...node, ...update };
    }

    if (node.children) {
      return {
        ...node,
        children: updateNode(node.children, id, update),
      };
    }

    return node;
  });
}

function calculateDependencyRisk(count: number): "low" | "medium" | "high" {
  if (count >= 3) return "high";
  if (count >= 1) return "medium";
  return "low";
}

function riskColor(level: string) {
  if (level === "high") return "text-red-400";
  if (level === "medium") return "text-yellow-400";
  return "text-green-400";
}

import { useState } from "react";

function TreeNode({
  node,
  allNodes,
  onUpdate,
}: {
  node: WBSNode;
  allNodes: WBSNode[];
  onUpdate: (updatedNodes: WBSNode[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const flatNodes = flatten(allNodes);
  const availableDeps = flatNodes.filter((n) => n.id !== node.id);

  return (
    <div className="mb-6 bg-slate-900/40 border border-slate-700 rounded-lg p-4 transition-all duration-300">

      {/* Header */}
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4 flex-wrap">
          <div className="font-semibold text-blue-400">
            {node.title}
          </div>

          <div className="text-sm text-green-400">
            ({node.estimatedEffortHours}h)
          </div>

          <div className={`text-xs font-semibold ${riskColor(node.dependencyRiskLevel)}`}>
            Risk: {node.dependencyRiskLevel.toUpperCase()}
          </div>
        </div>

        <div className="text-slate-400 text-sm">
          {expanded ? "− Collapse" : "+ Expand"}
        </div>
      </div>

      {/* Animated Content */}
      <div
        className={`overflow-hidden transition-all duration-500 ${
          expanded ? "max-h-[1000px] mt-4 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="space-y-4">

          {/* Deliverable Definition */}
          <div>
            <div className="text-xs text-slate-400 mb-1">Deliverable Definition</div>
            <div className="text-sm text-slate-300">
              {node.deliverableDefinition}
            </div>
          </div>

          {/* Acceptance Criteria */}
          <div>
            <div className="text-xs text-slate-400 mb-1">Acceptance Criteria</div>
            <div className="text-sm text-slate-300">
              {node.acceptanceCriteria}
            </div>
          </div>

          {/* Owner */}
          <div>
            <div className="text-xs text-slate-400 mb-1">Owner</div>
            <input
              type="text"
              placeholder="Assign Owner"
              value={node.owner ?? ""}
              onChange={(e) =>
                onUpdate(updateNode(allNodes, node.id, { owner: e.target.value }))
              }
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-sm"
            />
          </div>

          {/* Dependencies */}
          <div>
            <div className="text-xs text-slate-400 mb-1">Dependencies</div>
            <select
              multiple
              value={node.dependencies}
              onChange={(e) => {
                const selected = Array.from(
                  e.target.selectedOptions,
                  (option) => option.value
                );

                const riskLevel = calculateDependencyRisk(selected.length);

                onUpdate(
                  updateNode(allNodes, node.id, {
                    dependencies: selected,
                    dependencyRiskLevel: riskLevel,
                  })
                );
              }}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-sm"
            >
              {availableDeps.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  {dep.title}
                </option>
              ))}
            </select>
          </div>

          {/* Suggested Risks */}
          <div>
            <div className="text-xs text-slate-400 mb-1">Suggested Risks</div>
            <ul className="text-sm text-slate-300 list-disc ml-5">
              {node.suggestedRisks.map((risk, i) => (
                <li key={i}>{risk}</li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* Children */}
      {node.children && node.children.length > 0 && (
        <div className="ml-6 mt-4 border-l border-slate-700 pl-4">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              allNodes={allNodes}
              onUpdate={onUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WBSTree({ nodes, onUpdate }: Props) {
  return (
    <div>
      {nodes.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          allNodes={nodes}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}