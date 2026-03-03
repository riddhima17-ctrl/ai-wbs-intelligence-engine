import jsPDF from "jspdf";
import { WBSNode } from "@/types/wbs";

function flatten(nodes: WBSNode[], depth = 0): { node: WBSNode; depth: number }[] {
  let result: { node: WBSNode; depth: number }[] = [];

  for (const node of nodes) {
    result.push({ node, depth });

    if (node.children) {
      result = result.concat(flatten(node.children, depth + 1));
    }
  }

  return result;
}

export function exportWbsToPDF(
  title: string,
  nodes: WBSNode[],
  compliance: any,
  completeness: any
) {
  const doc = new jsPDF();

  let y = 10;

  doc.setFontSize(16);
  doc.text(`WBS Report: ${title}`, 10, y);
  y += 10;

  doc.setFontSize(12);
  doc.text(`Compliance Score: ${compliance?.score ?? "-"}/100`, 10, y);
  y += 6;

  doc.text(`Completeness Confidence: ${completeness?.confidence ?? "-"}%`, 10, y);
  y += 10;

  const flatNodes = flatten(nodes);

  flatNodes.forEach(({ node, depth }) => {
    const indent = depth * 5;

    if (y > 280) {
      doc.addPage();
      y = 10;
    }

    doc.setFontSize(11);
    doc.text(
      `${" ".repeat(depth * 2)}- ${node.title} (${node.estimatedEffortHours}h)`,
      10 + indent,
      y
    );

    y += 6;

    doc.setFontSize(9);
    doc.text(
      `Owner: ${node.owner ?? "Unassigned"}`,
      15 + indent,
      y
    );
    y += 5;

    doc.text(
      `Risk Level: ${node.dependencyRiskLevel}`,
      15 + indent,
      y
    );
    y += 8;
  });

  doc.save("WBS_Report.pdf");
}