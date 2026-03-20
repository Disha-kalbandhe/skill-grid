"use client";

import { memo, useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
  ReactFlow,
} from "@xyflow/react";
import { BookOpenCheck, ClipboardList, Hammer, PlayCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { LearningModule, ModuleType, ProficiencyLevel } from "@/types";

import "@xyflow/react/dist/style.css";

type ModuleNodeData = {
  learningModule: LearningModule;
  priority: "high" | "medium" | "low";
};

type ModuleGraphNode = Node<ModuleNodeData, "moduleNode">;

export type PathwayGraphProps = {
  modules: LearningModule[];
  onModuleSelect: (module: LearningModule) => void;
};

const moduleTypeIconMap: Record<ModuleType, LucideIcon> = {
  video: PlayCircle,
  article: BookOpenCheck,
  project: Hammer,
  quiz: ClipboardList,
};

const priorityAccent: Record<
  ModuleNodeData["priority"],
  { color: string; ring: string; label: string }
> = {
  high: {
    color: "#ef4444",
    ring: "shadow-[0_0_0_1px_rgba(239,68,68,0.5),0_10px_20px_rgba(239,68,68,0.18)]",
    label: "High",
  },
  medium: {
    color: "#eab308",
    ring: "shadow-[0_0_0_1px_rgba(234,179,8,0.5),0_10px_20px_rgba(234,179,8,0.18)]",
    label: "Medium",
  },
  low: {
    color: "#22c55e",
    ring: "shadow-[0_0_0_1px_rgba(34,197,94,0.5),0_10px_20px_rgba(34,197,94,0.18)]",
    label: "Low",
  },
};

function priorityFromSkills(
  moduleSkills: LearningModule["skillsCovered"],
): ModuleNodeData["priority"] {
  if (moduleSkills.length === 0) {
    return "low";
  }

  const scoreByProficiency: Record<ProficiencyLevel, number> = {
    beginner: 1,
    intermediate: 2,
    advanced: 3,
    expert: 4,
  };

  const maxScore = moduleSkills.reduce((max, skill) => {
    return Math.max(max, scoreByProficiency[skill.proficiencyLevel]);
  }, 1);

  if (maxScore >= 4) return "high";
  if (maxScore >= 3) return "medium";
  return "low";
}

const ModuleNodeCard = memo(function ModuleNodeCard({
  data,
}: NodeProps<ModuleGraphNode>) {
  const Icon = moduleTypeIconMap[data.learningModule.moduleType];
  const accent = priorityAccent[data.priority];

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-xl border border-indigo-400/70 bg-neutral-950 text-slate-100 ${accent.ring}`}
    >
      <div
        className="absolute inset-y-0 left-0 w-1.5"
        style={{ backgroundColor: accent.color }}
      />
      <div className="flex h-full flex-col justify-between px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 text-sm font-semibold leading-tight">
            {data.learningModule.title}
          </p>
          <Icon className="h-4 w-4 shrink-0 text-indigo-200" />
        </div>
        <div className="flex items-center justify-between">
          <span className="rounded-md border border-indigo-300/40 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-100">
            {data.learningModule.duration}h
          </span>
          <span className="text-[11px] font-medium text-slate-300">
            {accent.label}
          </span>
        </div>
      </div>
    </div>
  );
});

const nodeTypes = {
  moduleNode: ModuleNodeCard,
} satisfies NodeTypes;

export default function PathwayGraph({
  modules,
  onModuleSelect,
}: PathwayGraphProps) {
  const nodes = useMemo<ModuleGraphNode[]>(() => {
    return modules.map((learningModule, index) => {
      const priority = priorityFromSkills(learningModule.skillsCovered);

      return {
        id: learningModule.id,
        type: "moduleNode",
        data: {
          learningModule,
          priority,
        },
        position: {
          x: index * 260,
          y: index % 2 === 0 ? 40 : 170,
        },
        style: {
          width: 200,
          height: 80,
        },
      };
    });
  }, [modules]);

  const edges = useMemo<Edge[]>(() => {
    return modules.slice(0, -1).map((learningModule, index) => {
      const nextModule = modules[index + 1];
      const priority = priorityFromSkills(learningModule.skillsCovered);

      return {
        id: `edge-${learningModule.id}-${nextModule.id}`,
        source: learningModule.id,
        target: nextModule.id,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: priorityAccent[priority].color,
        },
        style: {
          stroke: priorityAccent[priority].color,
          strokeWidth: 2,
        },
      };
    });
  }, [modules]);

  return (
    <div className="h-130 w-full overflow-hidden rounded-2xl border border-indigo-400/30 bg-[#0f0f0f]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        onNodeClick={(_, node) => {
          const selected = node.data?.learningModule;
          if (selected) {
            onModuleSelect(selected);
          }
        }}
      >
        <MiniMap
          pannable
          zoomable
          maskColor="rgba(15, 15, 15, 0.45)"
          className="bg-neutral-950!"
          nodeColor={(node) => {
            const priority = (node.data as ModuleNodeData | undefined)
              ?.priority;
            return priority ? priorityAccent[priority].color : "#6366f1";
          }}
        />
        <Controls className="bg-neutral-950! text-slate-100!" />
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1.2}
          color="#3f3f46"
        />
      </ReactFlow>
    </div>
  );
}
