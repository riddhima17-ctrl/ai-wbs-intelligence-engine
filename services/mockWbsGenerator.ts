import { WBSNode } from "@/types/wbs";

function effortFlag(hours: number): "valid" | "too_low" | "too_high" {
  if (hours < 8) return "too_low";
  if (hours > 80) return "too_high";
  return "valid";
}

function createNode(
  id: string,
  level: number,
  title: string,
  hours: number,
  children?: WBSNode[]
): WBSNode {
  return {
    id,
    level,
    title,
    deliverableDefinition: `${title} deliverable defined with measurable output.`,
    description: `Structured work package for ${title}.`,
    estimatedEffortHours: hours,
    effortFlag: effortFlag(hours),
    owner: null,
    dependencies: [],
    dependencyRiskLevel: "low",
    suggestedRisks: [`Scope creep risk in ${title}`, `Resource constraint risk`],
    acceptanceCriteria: `Completion of ${title} with defined measurable outcome.`,
    costEstimatePlaceholder: null,
    children,
  };
}

export function generateMockWBS(
  projectType: string,
  title: string
): WBSNode[] {
  const baseId = Date.now().toString();

  if (projectType === "technical") {
    return [
      createNode(`${baseId}-1`, 1, "Product Architecture", 40, [
        createNode(`${baseId}-1-1`, 2, "System Design", 24),
        createNode(`${baseId}-1-2`, 2, "API Specifications", 32),
      ]),
      createNode(`${baseId}-2`, 1, "Development", 60, [
        createNode(`${baseId}-2-1`, 2, "Frontend Implementation", 48),
        createNode(`${baseId}-2-2`, 2, "Backend Implementation", 56),
      ]),
      createNode(`${baseId}-3`, 1, "Testing & Validation", 32),
    ];
  }

  if (projectType === "enterprise") {
    return [
      createNode(`${baseId}-1`, 1, "Stakeholder Alignment", 24),
      createNode(`${baseId}-2`, 1, "Process Implementation", 64),
      createNode(`${baseId}-3`, 1, "Change Management", 40),
    ];
  }

  return [
    createNode(`${baseId}-1`, 1, "Planning & Strategy", 24),
    createNode(`${baseId}-2`, 1, "Execution", 56),
    createNode(`${baseId}-3`, 1, "Monitoring & Closure", 32),
  ];
}