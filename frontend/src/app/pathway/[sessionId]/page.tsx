"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Clock3, Layers3 } from "lucide-react";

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
    badge: "bg-red-500/15 text-red-300 border-red-400/40",
  },
  medium: {
    label: "Medium",
    graph: "#eab308",
    bar: "[&_[data-slot=progress-indicator]]:bg-yellow-500",
    badge: "bg-yellow-500/15 text-yellow-300 border-yellow-400/40",
  },
  low: {
    label: "Low",
    graph: "#22c55e",
    bar: "[&_[data-slot=progress-indicator]]:bg-green-500",
    badge: "bg-green-500/15 text-green-300 border-green-400/40",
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
    <Card className="border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-slate-100">Skill Gap Overview</CardTitle>
        <CardDescription className="text-slate-300">
          Prioritized skill gaps identified by SkillGrid AI.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {skillGaps.length === 0 ? (
          <p className="text-sm text-slate-400">
            No skill gaps were found for this pathway.
          </p>
        ) : (
          skillGaps.map((gap) => {
            const percentage = Math.round(gap.gapScore * 100);
            const priority = priorityMeta[gap.priority];

            return (
              <div
                key={`${gap.skill.id}-${gap.priority}`}
                className="space-y-2 rounded-lg border border-white/10 bg-slate-950/50 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-100">
                    {gap.skill.name}
                  </p>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${priority.badge}`}
                  >
                    {priority.label}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {gap.currentLevel} to {gap.requiredLevel}
                  </span>
                  <span>{percentage}% gap</span>
                </div>
                <Progress
                  value={percentage}
                  className={`h-2 bg-slate-800 ${priority.bar}`}
                />
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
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
              <p className="text-sm font-semibold">{module.title}</p>
              <p className="text-xs text-slate-300">{module.duration}h</p>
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
          background: "rgba(15, 23, 42, 0.88)",
          color: "#e2e8f0",
          boxShadow: `0 8px 24px ${color}35`,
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
    <Card className="border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-slate-100">Pathway Graph</CardTitle>
        <CardDescription className="text-slate-300">
          Modules sequenced by recommended learning order.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-107.5 w-full overflow-hidden rounded-xl border border-white/10 bg-slate-950/80">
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
              className="bg-slate-900!"
            />
            <Controls className="bg-slate-900! text-slate-100!" />
            <Background color="#475569" gap={22} size={1} />
          </ReactFlow>
        </div>
      </CardContent>
    </Card>
  );
}

function ReasoningTrace({ reasoningTrace }: { reasoningTrace: string[] }) {
  return (
    <Card className="border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-slate-100">AI Reasoning Trace</CardTitle>
        <CardDescription className="text-slate-300">
          Why each recommendation appears in your personalized pathway.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {reasoningTrace.length === 0 ? (
          <p className="text-sm text-slate-400">
            No reasoning trace was returned.
          </p>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {reasoningTrace.map((trace, index) => (
              <AccordionItem
                key={`trace-${index + 1}`}
                value={`item-${index + 1}`}
              >
                <AccordionTrigger className="text-slate-100">
                  Recommendation {index + 1}
                </AccordionTrigger>
                <AccordionContent className="text-slate-300">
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
      <div className="h-24 rounded-xl border border-white/10 bg-slate-900/70" />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="h-72 rounded-xl border border-white/10 bg-slate-900/70" />
          <div className="h-72 rounded-xl border border-white/10 bg-slate-900/70" />
        </div>
        <div className="h-136 rounded-xl border border-white/10 bg-slate-900/70" />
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

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute right-0 top-24 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(129,140,248,0.14),transparent_42%),linear-gradient(180deg,rgba(15,23,42,0.7),rgba(2,6,23,1))]" />
      </div>

      <main className="relative mx-auto w-full max-w-7xl px-6 py-10 md:px-10 md:py-14">
        {isLoading ? (
          <PathwayLoadingSkeleton />
        ) : error ? (
          <Card className="border border-red-400/40 bg-red-500/10">
            <CardHeader>
              <CardTitle className="text-red-200">
                Unable to load pathway
              </CardTitle>
              <CardDescription className="text-red-100/90">
                {error}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : pathway ? (
          <div className="space-y-6">
            {shouldShowWarningBanner ? (
              <Card className="border border-yellow-400/50 bg-yellow-500/10">
                <CardContent className="py-4 text-sm font-medium text-yellow-100">
                  ⚠️ No modules were generated. The AI may have encountered an
                  issue parsing your documents. Please try again.
                </CardContent>
              </Card>
            ) : null}

            <Card className="border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
              <CardHeader className="space-y-3">
                <CardTitle className="text-2xl text-slate-100">
                  {pathway.targetRole}
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Candidate: {pathway.candidateName}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                  <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                    Session
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-100">
                    {pathway.sessionId}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                  <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                    Total Duration
                  </p>
                  <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-slate-100">
                    <Clock3 className="h-4 w-4 text-indigo-300" />
                    {pathway.estimatedDuration} hours
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                  <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                    Modules
                  </p>
                  <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-slate-100">
                    <Layers3 className="h-4 w-4 text-indigo-300" />
                    {pathway.modules.length}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
              <div className="space-y-6">
                <SkillGapCard skillGaps={pathway.skillGaps} />
                <PathwayGraph
                  modules={pathway.modules}
                  skillGaps={pathway.skillGaps}
                  onModuleSelect={setSelectedModule}
                />
                <ReasoningTrace reasoningTrace={pathway.reasoningTrace} />
              </div>

              <aside className="xl:sticky xl:top-6 xl:h-fit">
                <Card className="border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-slate-100">
                      Module Details
                    </CardTitle>
                    <CardDescription className="text-slate-300">
                      Click a node in the graph to inspect content.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {selectedModule ? (
                      <div className="space-y-4 text-sm">
                        <div>
                          <p className="font-semibold text-slate-100">
                            {selectedModule.title}
                          </p>
                          <p className="mt-1 text-slate-300">
                            {selectedModule.description}
                          </p>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                            Type
                          </p>
                          <p className="mt-1 text-slate-100">
                            {selectedModule.moduleType}
                          </p>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                            Duration
                          </p>
                          <p className="mt-1 text-slate-100">
                            {selectedModule.duration} hours
                          </p>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                            Skills Covered
                          </p>
                          <ul className="mt-2 space-y-1 text-slate-200">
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
                        <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3">
                          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
                            Prerequisites
                          </p>
                          <ul className="mt-2 space-y-1 text-slate-200">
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
                          className="inline-flex text-sm font-medium text-indigo-300 underline-offset-4 hover:underline"
                        >
                          Open Learning Resource
                        </a>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">
                        Select a module node to view details.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </aside>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
