"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Clock3,
  GitBranch,
  ExternalLink,
} from "lucide-react";

import type { LearningModule, ProficiencyLevel } from "@/types/index";

type InteractivePathwayProps = {
  modules: LearningModule[];
  onModuleSelect: (module: LearningModule) => void;
  storageKey?: string;
};

type PriorityFilter = "all" | "high" | "medium" | "low";
type PriorityLevelLocal = "high" | "medium" | "low";

const STORAGE_KEY = "skillgrid_completed";

function getModulePriority(module: LearningModule): PriorityLevelLocal {
  const rank: Record<ProficiencyLevel, number> = {
    beginner: 1,
    intermediate: 2,
    advanced: 3,
    expert: 4,
  };

  const maxRank = module.skillsCovered.reduce((max, skill) => {
    return Math.max(max, rank[skill.proficiencyLevel]);
  }, 1);

  if (maxRank >= 4) return "high";
  if (maxRank >= 3) return "medium";
  return "low";
}

function getTypeBadgeClass(moduleType: LearningModule["moduleType"]) {
  if (moduleType === "video") return "bg-violet-100 text-violet-700";
  if (moduleType === "article") return "bg-blue-100 text-blue-700";
  if (moduleType === "project") return "bg-amber-100 text-amber-700";
  return "bg-emerald-100 text-emerald-700";
}

function getPriorityBadgeClass(priority: PriorityLevelLocal) {
  if (priority === "high") return "bg-red-100 text-red-700";
  if (priority === "medium") return "bg-amber-100 text-amber-700";
  return "bg-emerald-100 text-emerald-700";
}

function getPriorityLabel(priority: PriorityLevelLocal) {
  if (priority === "high") return "High";
  if (priority === "medium") return "Medium";
  return "Low";
}

export default function InteractivePathway({
  modules,
  onModuleSelect,
  storageKey = STORAGE_KEY,
}: InteractivePathwayProps) {
  const [completedModules, setCompletedModules] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();

    const validModuleIds = new Set(modules.map((module) => module.id));

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return new Set();

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();

      const filtered = parsed
        .map((id) => String(id))
        .filter((id) => validModuleIds.has(id));

      return new Set(filtered);
    } catch {
      return new Set();
    }
  });
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<PriorityFilter>("all");

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(
      storageKey,
      JSON.stringify(Array.from(completedModules)),
    );
  }, [completedModules, storageKey]);

  const moduleWithPriority = useMemo(() => {
    return modules.map((module) => ({
      module,
      priority: getModulePriority(module),
    }));
  }, [modules]);

  const filteredModules = useMemo(() => {
    if (filterPriority === "all") return moduleWithPriority;
    return moduleWithPriority.filter(
      (item) => item.priority === filterPriority,
    );
  }, [moduleWithPriority, filterPriority]);

  const completedCount = completedModules.size;
  const totalCount = modules.length;
  const progressPercent = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0;

  const totalHours = useMemo(() => {
    return modules.reduce(
      (sum, module) => sum + (Number(module.duration) || 0),
      0,
    );
  }, [modules]);

  const completedHours = useMemo(() => {
    return modules.reduce((sum, module) => {
      if (!completedModules.has(module.id)) return sum;
      return sum + (Number(module.duration) || 0);
    }, 0);
  }, [modules, completedModules]);

  const remainingModules = Math.max(0, totalCount - completedCount);

  const toggleComplete = (moduleId: string) => {
    setCompletedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-md">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
            <GitBranch className="h-4 w-4" />
          </span>
          <h3 className="text-base font-semibold text-slate-900">
            Learning Pathway
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-sm text-slate-500">
            {completedCount}/{totalCount} complete
          </p>
          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {progressPercent}%
          </span>
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs text-slate-500">Your Progress</p>
          <p className="text-xs font-bold text-indigo-600">
            {progressPercent}%
          </p>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500 transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            ["all", "All"],
            ["high", "High Priority"],
            ["medium", "Medium"],
            ["low", "Low"],
          ] as Array<[PriorityFilter, string]>
        ).map(([value, label]) => {
          const isActive = filterPriority === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilterPriority(value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filteredModules.map(({ module, priority }, index) => {
          const isCompleted = completedModules.has(module.id);
          const isExpanded = expandedModule === module.id;

          const cardClass = isCompleted
            ? "border-emerald-200 bg-emerald-50/40"
            : priority === "high"
              ? "border-red-200 bg-white hover:border-red-300 hover:shadow-md"
              : priority === "medium"
                ? "border-amber-200 bg-white hover:border-amber-300 hover:shadow-md"
                : "border-emerald-200 bg-white hover:border-emerald-300 hover:shadow-md";

          const accentClass = isCompleted
            ? "bg-emerald-400"
            : priority === "high"
              ? "bg-linear-to-b from-red-400 to-rose-500"
              : priority === "medium"
                ? "bg-linear-to-b from-amber-400 to-orange-400"
                : "bg-linear-to-b from-emerald-400 to-green-500";

          return (
            <div
              key={module.id}
              className={`relative overflow-hidden rounded-xl border transition-all duration-200 ${cardClass}`}
            >
              <div
                className={`absolute top-0 bottom-0 left-0 w-1 ${accentClass}`}
              />

              <div className="flex items-center gap-3 py-4 pr-4 pl-5">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleComplete(module.id);
                  }}
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                    isCompleted
                      ? "border-emerald-500 bg-emerald-500"
                      : "border-slate-300 hover:border-indigo-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3 text-white" />
                  ) : null}
                </button>

                <p className="w-4 text-xs font-bold text-slate-400">
                  {(index + 1).toString().padStart(2, "0")}
                </p>

                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() =>
                    setExpandedModule((prev) =>
                      prev === module.id ? null : module.id,
                    )
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className={`truncate text-sm font-semibold ${
                        isCompleted
                          ? "text-slate-400 line-through"
                          : "text-slate-800"
                      }`}
                    >
                      {module.title}
                    </p>
                  </div>

                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${getTypeBadgeClass(module.moduleType)}`}
                    >
                      {module.moduleType}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock3 className="h-3 w-3" />
                      {module.duration}h
                    </span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${getPriorityBadgeClass(priority)}`}
                    >
                      {getPriorityLabel(priority)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onModuleSelect(module);
                    }}
                    className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 transition-all duration-200 hover:bg-indigo-100 hover:text-indigo-800"
                  >
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedModule((prev) =>
                        prev === module.id ? null : module.id,
                      )
                    }
                    className="text-slate-400 transition-all duration-200"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>

              {isExpanded ? (
                <div className="space-y-3 border-t border-dashed border-slate-200 bg-white/80 pt-3 pr-4 pb-4 pl-5">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {module.description}
                  </p>

                  <div>
                    <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                      Skills Covered:
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {module.skillsCovered.map((skill) => (
                        <span
                          key={`${module.id}-${skill.id}`}
                          className="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {module.prerequisites.length > 0 ? (
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                        Prerequisites:
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {module.prerequisites.map((item, prereqIndex) => (
                          <span
                            key={`${module.id}-prereq-${prereqIndex}`}
                            className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {module.resourceUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          window.open(
                            module.resourceUrl,
                            "_blank",
                            "noopener,noreferrer",
                          )
                        }
                        className="flex items-center gap-1 rounded-lg bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:shadow-md"
                      >
                        Open Resource
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => toggleComplete(module.id)}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                        isCompleted
                          ? "border border-red-200 text-red-500 hover:bg-red-50"
                          : "border border-emerald-300 text-emerald-600 hover:bg-emerald-50"
                      }`}
                    >
                      {isCompleted ? "Mark Incomplete" : "Mark Complete"}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}

        {filteredModules.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            No modules match this priority filter.
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">
          {completedHours.toFixed(1)} / {totalHours.toFixed(1)} hrs completed
        </p>

        {completedCount === totalCount && totalCount > 0 ? (
          <p className="animate-bounce font-semibold text-emerald-600">
            🎉 Pathway Complete!
          </p>
        ) : (
          <p className="text-sm text-slate-400">
            {remainingModules} modules remaining
          </p>
        )}
      </div>
    </div>
  );
}
