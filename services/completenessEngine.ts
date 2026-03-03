import { WBSNode } from "@/types/wbs";

interface CompletenessResult {
  confidence: number;
  missingTypicalDeliverables: string[];
  notes: string[];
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

export function evaluateCompleteness(
  projectType: string,
  nodes: WBSNode[]
): CompletenessResult {
  const allNodes = flatten(nodes);
  const titles = allNodes.map((n) => n.title.toLowerCase());

  const notes: string[] = [];
  const missing: string[] = [];

  const typicalTechnical = [
    "architecture",
    "design",
    "development",
    "testing",
    "deployment"
  ];

  const typicalEnterprise = [
    "stakeholder",
    "implementation",
    "training",
    "change management"
  ];

  const typicalStartup = [
    "strategy",
    "execution",
    "validation",
    "monitoring"
  ];

  let expected: string[] = [];

  if (projectType === "technical") expected = typicalTechnical;
  else if (projectType === "enterprise") expected = typicalEnterprise;
  else expected = typicalStartup;

  expected.forEach((keyword) => {
    const found = titles.some((t) => t.includes(keyword));
    if (!found) missing.push(keyword);
  });

  if (nodes.length < 3) {
    notes.push("Structure appears shallow. Consider deeper decomposition.");
  }

  const totalEffort = allNodes.reduce(
    (sum, n) => sum + n.estimatedEffortHours,
    0
  );

  const highestEffort = Math.max(
    ...allNodes.map((n) => n.estimatedEffortHours)
  );

  if (highestEffort / totalEffort > 0.6) {
    notes.push("Effort heavily concentrated in one work package.");
  }

  let confidence = 100;

  confidence -= missing.length * 10;
  confidence -= notes.length * 5;

  if (confidence < 40) confidence = 40;

  return {
    confidence,
    missingTypicalDeliverables: missing,
    notes,
  };
}