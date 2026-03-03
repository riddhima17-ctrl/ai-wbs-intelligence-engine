import { WBSNode } from "@/types/wbs";

interface ComplianceResult {
  score: number;
  breakdown: {
    effortCompliance: number;
    ownerCoverage: number;
    acceptanceCoverage: number;
    riskCoverage: number;
    structuralDepth: number;
  };
}

function flattenNodes(nodes: WBSNode[]): WBSNode[] {
  let result: WBSNode[] = [];

  for (const node of nodes) {
    result.push(node);
    if (node.children) {
      result = result.concat(flattenNodes(node.children));
    }
  }

  return result;
}

export function evaluateCompliance(nodes: WBSNode[]): ComplianceResult {
  const allNodes = flattenNodes(nodes);

  const total = allNodes.length;

  const validEffort = allNodes.filter(
    (n) => n.effortFlag === "valid"
  ).length;

  const ownersAssigned = allNodes.filter(
    (n) => n.owner !== null
  ).length;

  const acceptanceDefined = allNodes.filter(
    (n) => n.acceptanceCriteria && n.acceptanceCriteria.length > 10
  ).length;

  const risksDefined = allNodes.filter(
    (n) => n.suggestedRisks && n.suggestedRisks.length > 0
  ).length;

  const depthScore = nodes.length >= 3 ? 1 : 0.5;

  const effortScore = (validEffort / total) * 20;
  const ownerScore = (ownersAssigned / total) * 15;
  const acceptanceScore = (acceptanceDefined / total) * 15;
  const riskScore = (risksDefined / total) * 10;
  const structureScore = depthScore * 10;
  const highRiskNodes = allNodes.filter(
  (n) => n.dependencyRiskLevel === "high"
).length;

const riskPenalty = highRiskNodes * 5;

  let finalScore =
  effortScore +
  ownerScore +
  acceptanceScore +
  riskScore +
  structureScore -
  riskPenalty;

if (finalScore < 0) finalScore = 0;

  return {
    score: Math.round(finalScore),
    breakdown: {
      effortCompliance: Math.round(effortScore),
      ownerCoverage: Math.round(ownerScore),
      acceptanceCoverage: Math.round(acceptanceScore),
      riskCoverage: Math.round(riskScore),
      structuralDepth: Math.round(structureScore),
    },
  };
}