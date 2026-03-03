export type DependencyRiskLevel = "low" | "medium" | "high";

export interface WBSNode {
  id: string;
  level: number;
  title: string;
  deliverableDefinition: string;
  description: string;

  estimatedEffortHours: number;
  effortFlag: "valid" | "too_low" | "too_high";

  owner: string | null;

  dependencies: string[];
  dependencyRiskLevel: DependencyRiskLevel;

  suggestedRisks: string[];

  acceptanceCriteria: string;

  costEstimatePlaceholder: number | null;

  children?: WBSNode[];
}