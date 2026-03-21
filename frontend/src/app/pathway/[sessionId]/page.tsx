"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Background,
  Controls,
  type Edge,
  MarkerType,
  MiniMap,
  ReactFlow,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  BarChart2,
  Clock3,
  Download,
  GitBranch,
  Layers3,
} from "lucide-react";

import { getPathway } from "@/lib/api";
import type {
  LearningModule,
  LearningPathway,
  PriorityLevel,
  SkillGap,
} from "@/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const priorityMeta: Record<
  PriorityLevel,
  { label: string; graph: string; bar: string; badge: string }
> = {
  high: {
    label: "High",
    graph: "#ef4444",
    bar: "[&_[data-slot=progress-indicator]]:bg-red-500",
    badge: "bg-red-50 text-red-700 border-red-200",
  },
  medium: {
    label: "Medium",
    graph: "#eab308",
    bar: "[&_[data-slot=progress-indicator]]:bg-yellow-500",
    badge: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  low: {
    label: "Low",
    graph: "#22c55e",
    bar: "[&_[data-slot=progress-indicator]]:bg-green-500",
    badge: "bg-green-50 text-green-700 border-green-200",
  },
};

function getModulePriority(
  module: LearningModule,
  skillGaps: SkillGap[],
): PriorityLevel {
  const matched = module.skillsCovered
    .map((skill) =>
      skillGaps.find(
        (gap) =>
          gap.skill.id === skill.id ||
          gap.skill.name.toLowerCase() === skill.name.toLowerCase(),
      ),
    )
    .filter(Boolean) as SkillGap[];

  if (matched.some((gap) => gap.priority === "high")) return "high";
  if (matched.some((gap) => gap.priority === "medium")) return "medium";
  return "low";
}

function SkillGapCard({ skillGaps }: { skillGaps: SkillGap[] }) {
  return (
    <div className="space-y-4">
      {skillGaps.length === 0 ? (
        <p className="text-sm text-slate-500">
          No skill gaps were found for this pathway.
        </p>
      ) : (
        skillGaps.map((gap) => {
          const percentage = Math.round(gap.gapScore * 100);
          const priority = priorityMeta[gap.priority];

          return (
            <div
              key={`${gap.skill.id}-${gap.priority}`}
              className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 transition-all duration-200 hover:bg-slate-50"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-900">
                  {gap.skill.name}
                </p>
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${priority.badge}`}
                >
                  {priority.label}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {gap.currentLevel} to {gap.requiredLevel}
                </span>
                <span>{percentage}% gap</span>
              </div>
              <Progress
                value={percentage}
                className={`h-2 bg-slate-200 ${priority.bar}`}
              />
            </div>
          );
        })
      )}
    </div>
  );
}

function PathwayGraph({
  modules,
  skillGaps,
  onModuleSelect,
}: {
  modules: LearningModule[];
  skillGaps: SkillGap[];
  onModuleSelect: (module: LearningModule | null) => void;
}) {
  const nodes = useMemo<Node[]>(() => {
    return modules.map((module, index) => {
      const priority = getModulePriority(module, skillGaps);
      const color = priorityMeta[priority].graph;

      return {
        id: module.id,
        data: {
          label: (
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">
                {module.title}
              </p>
              <p className="text-xs text-slate-500">{module.duration}h</p>
            </div>
          ),
        },
        position: {
          x: index * 280,
          y: index % 2 === 0 ? 0 : 120,
        },
        style: {
          width: 240,
          borderRadius: 12,
          border: `1px solid ${color}`,
          background: "#ffffff",
          color: "#0f172a",
          boxShadow: "0 1px 2px rgba(15, 23, 42, 0.08)",
        },
      };
    });
  }, [modules, skillGaps]);

  const edges = useMemo<Edge[]>(() => {
    return modules.slice(0, -1).map((module, index) => {
      const priority = getModulePriority(module, skillGaps);
      const color = priorityMeta[priority].graph;

      return {
        id: `e-${module.id}-${modules[index + 1]?.id}`,
        source: module.id,
        target: modules[index + 1]?.id ?? "",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color,
        },
        style: {
          stroke: color,
          strokeWidth: 2,
        },
      };
    });
  }, [modules, skillGaps]);

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-1 ring-slate-100 transition-all duration-200 hover:shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
            <GitBranch className="h-5 w-5" />
          </span>
          Learning Pathway
        </CardTitle>
        <CardDescription className="text-slate-500">
          Sequenced by AI based on skill dependencies.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-107.5 w-full overflow-hidden rounded-xl border border-slate-200 bg-linear-to-br from-slate-50 to-indigo-50/20 ring-1 ring-slate-100">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            onNodeClick={(_, node) => {
              const selectedItem =
                modules.find((item) => item.id === node.id) ?? null;
              onModuleSelect(selectedItem);
            }}
            proOptions={{ hideAttribution: true }}
          >
            <MiniMap
              pannable
              zoomable
              nodeColor={(node) => {
                const selectedItem = modules.find(
                  (item) => item.id === node.id,
                );
                if (!selectedItem) return "#64748b";
                return priorityMeta[getModulePriority(selectedItem, skillGaps)]
                  .graph;
              }}
              className="rounded-xl border border-slate-200 bg-white! shadow-md"
            />
            <Controls className="rounded-xl border border-slate-200 bg-white! text-slate-700! shadow-sm" />
            <Background color="#e2e8f0" gap={22} size={1} />
          </ReactFlow>
        </div>
      </CardContent>
    </Card>
  );
}

function ReasoningTrace({ reasoningTrace }: { reasoningTrace: string[] }) {
  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-1 ring-slate-100 transition-all duration-200 hover:shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
            <Layers3 className="h-5 w-5" />
          </span>
          AI Reasoning Trace
        </CardTitle>
        <CardDescription className="text-slate-500">
          Why each recommendation appears in your personalized pathway.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {reasoningTrace.length === 0 ? (
          <p className="text-sm text-slate-500">
            No reasoning trace was returned.
          </p>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {reasoningTrace.map((trace, index) => (
              <AccordionItem
                key={`trace-${index + 1}`}
                value={`item-${index + 1}`}
              >
                <AccordionTrigger className="text-slate-900 transition-all duration-200 hover:text-indigo-700">
                  Recommendation {index + 1}
                </AccordionTrigger>
                <AccordionContent className="text-slate-600">
                  {trace}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}

function PathwayLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 rounded-xl border border-indigo-100 bg-white" />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="h-72 rounded-xl border border-slate-200 bg-white" />
          <div className="h-72 rounded-xl border border-slate-200 bg-white" />
        </div>
        <div className="h-136 rounded-xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

export default function PathwayPage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params?.sessionId;

  const [pathway, setPathway] = useState<LearningPathway | null>(null);
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    let mounted = true;

    async function loadPathway() {
      try {
        setIsLoading(true);
        setError(null);
        const storageKey = `pathway_${sessionId}`;
        const cachedPathwayRaw = sessionStorage.getItem(storageKey);

        if (cachedPathwayRaw) {
          const cachedPathway = JSON.parse(cachedPathwayRaw) as LearningPathway;

          if (!mounted) return;

          setPathway(cachedPathway);
          setSelectedModule(cachedPathway.modules[0] ?? null);
          console.log("Pathway data loaded:", cachedPathway);
          return;
        }

        const response = await getPathway(sessionId);

        if (!mounted) return;

        setPathway(response);
        setSelectedModule(response.modules[0] ?? null);
        console.log("Pathway data loaded:", response);
      } catch (err) {
        if (!mounted) return;

        setError(
          err instanceof Error ? err.message : "Failed to load pathway.",
        );
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadPathway();

    return () => {
      mounted = false;
    };
  }, [sessionId]);

  const shouldShowWarningBanner = useMemo(() => {
    if (!pathway) return false;

    const candidateName =
      (pathway as LearningPathway & { candidate_name?: string })
        .candidate_name ?? pathway.candidateName;
    const targetRole =
      (pathway as LearningPathway & { target_role?: string }).target_role ??
      pathway.targetRole;

    return (
      pathway.modules.length === 0 ||
      candidateName === "Candidate" ||
      targetRole === "Target Role"
    );
  }, [pathway]);

  const candidateDisplayName = useMemo(() => {
    if (!pathway) return "Candidate";
    return (
      (pathway as LearningPathway & { candidate_name?: string })
        .candidate_name ?? pathway.candidateName
    );
  }, [pathway]);

  const targetRoleDisplay = useMemo(() => {
    if (!pathway) return "Target Role";
    return (
      (pathway as LearningPathway & { target_role?: string }).target_role ??
      pathway.targetRole
    );
  }, [pathway]);

  const candidateInitials = useMemo(() => {
    const parts = candidateDisplayName.split(" ").filter(Boolean).slice(0, 2);
    return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "C";
  }, [candidateDisplayName]);

  const handleDownloadPathway = useCallback(() => {
    if (!pathway || !sessionId) return;

    const pathwayData = pathway as LearningPathway & {
      candidate_name?: string;
      target_role?: string;
      estimated_duration?: number;
      reasoning_trace?: string[];
      skill_gaps?: SkillGap[];
    };

    const candidateName = pathwayData.candidate_name ?? pathway.candidateName;
    const targetRole = pathwayData.target_role ?? pathway.targetRole;
    const estimatedDuration =
      pathwayData.estimated_duration ?? pathway.estimatedDuration;
    const reasoningTrace =
      pathwayData.reasoning_trace ?? pathway.reasoningTrace;
    const skillGaps = pathwayData.skill_gaps ?? pathway.skillGaps;

    const report = [
      "SKILLGRID LEARNING PATHWAY REPORT",
      "",
      `Session ID: ${sessionId}`,
      `Candidate: ${candidateName}`,
      `Target Role: ${targetRole}`,
      `Estimated Duration: ${estimatedDuration} hours`,
      `Total Modules: ${pathway.modules.length}`,
      `Total Skill Gaps: ${skillGaps.length}`,
      "",
      "SKILL GAPS",
      "----------",
      ...(skillGaps.length === 0
        ? ["No major skill gaps detected."]
        : skillGaps.map(
            (gap, index) =>
              `${index + 1}. ${gap.skill.name} (${gap.skill.category}) | Current: ${gap.currentLevel} | Required: ${gap.requiredLevel} | Priority: ${gap.priority.toUpperCase()} | Gap: ${Math.round(gap.gapScore * 100)}%`,
          )),
      "",
      "LEARNING MODULES",
      "----------------",
      ...pathway.modules.map((module, index) => {
        const skills =
          module.skillsCovered.length > 0
            ? module.skillsCovered.map((skill) => skill.name).join(", ")
            : "No mapped skills";
        const prerequisites =
          module.prerequisites.length > 0
            ? module.prerequisites.join(", ")
            : "None";

        return [
          `${index + 1}. ${module.title}`,
          `   Type: ${module.moduleType}`,
          `   Duration: ${module.duration} hours`,
          `   Description: ${module.description}`,
          `   Skills: ${skills}`,
          `   Prerequisites: ${prerequisites}`,
          `   Resource: ${module.resourceUrl || "Not provided"}`,
          "",
        ].join("\n");
      }),
      "AI REASONING TRACE",
      "------------------",
      ...(reasoningTrace.length === 0
        ? ["No reasoning trace available."]
        : reasoningTrace.map((trace, index) => `${index + 1}. ${trace}`)),
      "",
      "Generated by SkillGrid",
    ].join("\n");

    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = downloadUrl;
    anchor.download = `skillgrid-pathway-report-${sessionId}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(downloadUrl);
  }, [pathway, sessionId]);

  const handleStartLearning = useCallback(() => {
    if (!pathway || pathway.modules.length === 0) return;

    const moduleToStart = selectedModule ?? pathway.modules[0] ?? null;
    if (!moduleToStart) return;

    setSelectedModule(moduleToStart);

    if (moduleToStart.resourceUrl) {
      window.open(moduleToStart.resourceUrl, "_blank", "noopener,noreferrer");
      return;
    }

    document
      .getElementById("module-details")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [pathway, selectedModule]);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-white to-indigo-50/20">
      <header className="border-b border-slate-200 bg-white px-8 py-4">
        <div className="grid items-center gap-3 md:grid-cols-3">
          <div className="flex items-center gap-3">
            <Link
              href="/onboard"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:border-slate-400 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-lg font-bold text-transparent">
              SkillGrid
            </span>
          </div>
          <p className="text-center text-sm text-slate-400">
            Results / Learning Pathway
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDownloadPathway}
              disabled={!pathway}
              className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 to-violet-600 px-3 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all duration-200 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-300"
            >
              <Download className="h-4 w-4" />
              Download Report
            </button>
            <button
              type="button"
              onClick={handleStartLearning}
              disabled={!pathway || pathway.modules.length === 0}
              className="rounded-lg border-2 border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition-all duration-200 hover:border-indigo-400 hover:bg-indigo-50"
            >
              Start Learning
            </button>
          </div>
        </div>
      </header>

      <main className="px-8 py-6">
        {isLoading ? (
          <PathwayLoadingSkeleton />
        ) : error ? (
          <Card className="border border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-800">
                Unable to load pathway
              </CardTitle>
              <CardDescription className="text-red-700">
                {error}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : pathway ? (
          <div className="space-y-6">
            {shouldShowWarningBanner ? (
              <Card className="border border-amber-300 bg-amber-50">
                <CardContent className="py-4 text-sm font-semibold text-amber-800">
                  ⚠️ No modules were generated. The AI may have encountered an
                  issue parsing your documents. Please try again.
                </CardContent>
              </Card>
            ) : null}

            <Card className="mx-8 mt-6 overflow-hidden border border-indigo-100 bg-white shadow-md shadow-indigo-50">
              <div className="h-1.5 bg-linear-to-r from-indigo-500 to-violet-600" />
              <CardContent className="flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
                    {candidateInitials}
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-2xl font-bold text-slate-900">
                      {candidateDisplayName}
                    </p>
                    <ArrowRight className="h-5 w-5 text-indigo-400" />
                    <p className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-2xl font-semibold text-transparent">
                      {targetRoleDisplay}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
                    <Clock3 className="h-4 w-4 text-indigo-500" />
                    {pathway.estimatedDuration} hrs estimated
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700">
                    <Layers3 className="h-4 w-4 text-violet-500" />
                    {pathway.modules.length} modules
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    {pathway.skillGaps.length} skill gaps
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="mx-8 mt-4 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              <div className="space-y-6">
                <PathwayGraph
                  modules={pathway.modules}
                  skillGaps={pathway.skillGaps}
                  onModuleSelect={setSelectedModule}
                />
                <ReasoningTrace reasoningTrace={pathway.reasoningTrace} />
              </div>

              <aside className="xl:sticky xl:top-6 xl:h-fit">
                <div className="space-y-6">
                  <Card
                    id="module-details"
                    className="border border-slate-200 bg-white shadow-sm ring-1 ring-slate-100 transition-all duration-200 hover:shadow-md"
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-slate-900">
                        <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                          <BarChart2 className="h-5 w-5" />
                        </span>
                        Skill Gap Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <SkillGapCard skillGaps={pathway.skillGaps} />
                    </CardContent>
                  </Card>

                  <Card className="border border-slate-200 bg-white shadow-sm ring-1 ring-slate-100 transition-all duration-200 hover:shadow-md">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-slate-900">
                        <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                          <Layers3 className="h-5 w-5" />
                        </span>
                        Module Details
                      </CardTitle>
                      <CardDescription className="text-slate-500">
                        Click a node in the graph to inspect content.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {selectedModule ? (
                        <div className="space-y-4 text-sm">
                          <div>
                            <p className="font-semibold text-slate-900">
                              {selectedModule.title}
                            </p>
                            <p className="mt-1 text-slate-600">
                              {selectedModule.description}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                              Type
                            </p>
                            <p className="mt-1 text-slate-800">
                              {selectedModule.moduleType}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                              Duration
                            </p>
                            <p className="mt-1 text-slate-800">
                              {selectedModule.duration} hours
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                              Skills Covered
                            </p>
                            <ul className="mt-2 space-y-1 text-slate-700">
                              {selectedModule.skillsCovered.length === 0 ? (
                                <li className="text-slate-400">
                                  No mapped skills
                                </li>
                              ) : (
                                selectedModule.skillsCovered.map((skill) => (
                                  <li key={skill.id}>• {skill.name}</li>
                                ))
                              )}
                            </ul>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                              Prerequisites
                            </p>
                            <ul className="mt-2 space-y-1 text-slate-700">
                              {selectedModule.prerequisites.length === 0 ? (
                                <li className="text-slate-400">
                                  No prerequisites
                                </li>
                              ) : (
                                selectedModule.prerequisites.map(
                                  (item, index) => (
                                    <li key={`${item}-${index}`}>• {item}</li>
                                  ),
                                )
                              )}
                            </ul>
                          </div>
                          <a
                            href={selectedModule.resourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex text-sm font-semibold text-indigo-600 underline-offset-4 transition-all duration-200 hover:text-indigo-700 hover:underline"
                          >
                            Open Learning Resource
                          </a>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          Select a module node to view details.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </aside>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
