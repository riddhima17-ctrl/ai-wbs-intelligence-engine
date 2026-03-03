"use client";

import { useState } from "react";
import { generateMockWBS } from "@/services/mockWbsGenerator";
import { WBSNode } from "@/types/wbs";
import WBSTree from "./WBSTree";
import { evaluateCompliance } from "@/services/complianceEngine";
import { evaluateCompleteness } from "@/services/completenessEngine";
import { exportWbsToPDF } from "@/services/pdfExporter";

export default function ProjectInputCard() {
  const [projectType, setProjectType] = useState("startup");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [wbsData, setWbsData] = useState<WBSNode[] | null>(null);
  const [compliance, setCompliance] = useState<any>(null);
  const [completeness, setCompleteness] = useState<any>(null);

  const handleGenerate = () => {
  if (!title.trim()) {
    alert("Please enter a project title.");
    return;
  }

  const result = generateMockWBS(projectType, title);
  setWbsData(result);

  const complianceResult = evaluateCompliance(result);
setCompliance(complianceResult);

const completenessResult = evaluateCompleteness(projectType, result);
setCompleteness(completenessResult);
};

  return (
    <section className="max-w-4xl mx-auto px-6 pb-24">
      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-xl p-8 shadow-xl">
        
        <h2 className="text-2xl font-semibold mb-6">
          Define Your Project
        </h2>

        <div className="mb-6">
          <label className="block mb-2 text-sm text-slate-400">
            Project Type
          </label>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="startup">Startup Initiative</option>
            <option value="enterprise">Enterprise Rollout</option>
            <option value="technical">Technical Product Build</option>
            <option value="non-technical">Non-Technical Initiative</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block mb-2 text-sm text-slate-400">
            Project Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., AI-Powered Learning Platform"
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="mb-6">
          <label className="block mb-2 text-sm text-slate-400">
            Project Description
          </label>
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe scope, objectives, constraints..."
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <button
          onClick={handleGenerate}
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 transition rounded-lg font-semibold"
        >
          Generate WBS Structure
        </button>

        {wbsData && (
  <button
    onClick={() =>
      exportWbsToPDF(title, wbsData, compliance, completeness)
    }
    className="mt-6 w-full px-6 py-3 bg-green-600 hover:bg-green-700 transition rounded-lg font-semibold"
  >
    Export WBS Report (PDF)
  </button>
)}

        {/* Render WBS Output */}
        {wbsData && (
          <div className="mt-10 border-t border-slate-700 pt-6">
            <h3 className="text-xl font-semibold mb-4">
              Generated WBS
            </h3>

           <WBSTree
  nodes={wbsData}
  onUpdate={(updated) => {
    setWbsData(updated);
    const complianceResult = evaluateCompliance(updated);
    setCompliance(complianceResult);
  }}
/>
          </div>
        )}

      
{compliance && (
  <div className="mt-8 bg-slate-800 border border-slate-700 rounded-lg p-6">
    <h4 className="text-lg font-semibold mb-3">
      WBS Compliance Score
    </h4>

    <div className="text-3xl font-bold text-blue-400 mb-4">
      {compliance.score} / 100
    </div>

    <div className="text-sm text-slate-300 space-y-1">
      <div>Effort Compliance: {compliance.breakdown.effortCompliance}</div>
      <div>Owner Coverage: {compliance.breakdown.ownerCoverage}</div>
      <div>Acceptance Criteria: {compliance.breakdown.acceptanceCoverage}</div>
      <div>Risk Coverage: {compliance.breakdown.riskCoverage}</div>
      <div>Structural Depth: {compliance.breakdown.structuralDepth}</div>
    </div>
  </div>
)}

{completeness && (
  <div className="mt-6 bg-slate-800 border border-slate-700 rounded-lg p-6">
    <h4 className="text-lg font-semibold mb-3">
      WBS Completeness Confidence
    </h4>

    <div className="text-3xl font-bold text-green-400 mb-4">
      {completeness.confidence}% Confidence
    </div>

    {completeness.missingTypicalDeliverables.length > 0 && (
      <div className="text-sm text-yellow-400 mb-2">
        Missing Typical Deliverables:{" "}
        {completeness.missingTypicalDeliverables.join(", ")}
      </div>
    )}

    {completeness.notes.length > 0 && (
      <div className="text-sm text-slate-300 space-y-1">
        {completeness.notes.map((note: string, i: number) => (
          <div key={i}>• {note}</div>
        ))}
      </div>
    )}
  </div>
)}

</div>
    </section>
  );
}