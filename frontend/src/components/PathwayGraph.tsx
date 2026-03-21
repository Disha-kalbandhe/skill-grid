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
  { color: string; leftBar: string; label: string }
> = {
  high: {
    color: "#f43f5e",
    leftBar: "bg-gradient-to-b from-red-400 to-rose-500",
    label: "High",
  },
  medium: {
    color: "#f59e0b",
    leftBar: "bg-gradient-to-b from-amber-400 to-orange-400",
    label: "Medium",
  },
  low: {
    color: "#22c55e",
    leftBar: "bg-gradient-to-b from-emerald-400 to-green-500",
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
  selected,
}: NodeProps<ModuleGraphNode>) {
  const Icon = moduleTypeIconMap[data.learningModule.moduleType];
  const accent = priorityAccent[data.priority];
  const moduleTypeColors: Record<ModuleType, string> = {
    video: "bg-purple-100 text-purple-700",
    article: "bg-blue-100 text-blue-700",
    project: "bg-amber-100 text-amber-700",
    quiz: "bg-emerald-100 text-emerald-700",
  };

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-md transition-all duration-200 hover:border-indigo-300 hover:shadow-lg ${
        selected
          ? "border-indigo-500 shadow-lg shadow-indigo-200 ring-2 ring-indigo-200"
          : ""
      }`}
    >
      <div
        className={`absolute inset-y-0 left-0 w-1 rounded-l-xl ${accent.leftBar}`}
      />
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 text-sm font-bold leading-snug text-slate-900">
            {data.learningModule.title}
          </p>
          <span
            className={`rounded-md p-1.5 ${moduleTypeColors[data.learningModule.moduleType]}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
            {data.learningModule.duration}h
          </span>
          <span className="text-[11px] font-medium text-slate-500">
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
          width: 210,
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
          color: "#6366f1",
        },
        style: {
          stroke: "#6366f1",
          strokeWidth: 2,
        },
        type: "smoothstep",
        animated: false,
      };
    });
  }, [modules]);

  return (
    <div className="h-130 w-full overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-indigo-50/40 ring-1 ring-indigo-100 shadow-sm">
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
          maskColor="rgba(248, 250, 252, 0.45)"
          className="rounded-xl border border-slate-200 bg-white! shadow-md"
          nodeColor={(node) => {
            const priority = (node.data as ModuleNodeData | undefined)
              ?.priority;
            return priority ? priorityAccent[priority].color : "#6366f1";
          }}
        />
        <Controls className="rounded-xl border border-slate-200 bg-white! text-slate-700! shadow-sm" />
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1.2}
          color="#cbd5e1"
        />
      </ReactFlow>
    </div>
  );
}
