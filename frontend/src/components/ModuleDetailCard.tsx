import { ArrowRight, BookOpen, Clock, ExternalLink, Tag } from "lucide-react";

import type { LearningModule } from "@/types/index";

type ModuleDetailCardProps = {
  module: LearningModule | null;
};

type ModuleLike = LearningModule & {
  duration_hours?: number;
  skills_covered?: Array<{ id?: string; name: string }>;
  resource_url?: string;
};

function getModuleTypeBadgeClass(moduleTypeRaw: string) {
  const moduleType = moduleTypeRaw.toUpperCase();

  if (moduleType === "VIDEO")
    return "bg-purple-100 text-purple-700 font-semibold";
  if (moduleType === "ARTICLE")
    return "bg-blue-100 text-blue-700 font-semibold";
  if (moduleType === "PROJECT")
    return "bg-orange-100 text-orange-700 font-semibold";
  if (moduleType === "QUIZ")
    return "bg-emerald-100 text-emerald-700 font-semibold";
  if (moduleType === "WORKSHOP")
    return "bg-pink-100 text-pink-700 font-semibold";
  return "bg-slate-100 text-slate-700 font-semibold";
}

export default function ModuleDetailCard({ module }: ModuleDetailCardProps) {
  if (!module) {
    return (
      <div className="rounded-xl border border-slate-200 bg-linear-to-br from-slate-50 to-indigo-50/30 p-6 shadow-sm">
        <div className="py-8 text-center">
          <span className="mx-auto w-fit rounded-2xl bg-indigo-100 p-4 text-indigo-500">
            <BookOpen className="h-8 w-8" aria-hidden="true" />
          </span>
          <p className="mt-3 font-bold text-slate-800">Select a Module</p>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
            Click any node in the pathway graph to view its details.
          </p>
        </div>
      </div>
    );
  }

  const moduleData = module as ModuleLike;
  const moduleTypeRaw = moduleData.moduleType ?? "module";
  const durationHours = moduleData.duration_hours ?? moduleData.duration ?? 0;
  const skillsCovered =
    moduleData.skills_covered ?? moduleData.skillsCovered ?? [];
  const resourceUrl = moduleData.resource_url ?? moduleData.resourceUrl ?? "";

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="-mx-5 -mt-5 mb-4 h-1 rounded-t-xl bg-linear-to-r from-indigo-500 to-violet-500" />
      <div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium tracking-wider uppercase ${getModuleTypeBadgeClass(moduleTypeRaw)}`}
        >
          {moduleTypeRaw}
        </span>

        <h3 className="mt-2 text-lg leading-snug font-bold text-slate-900">
          {moduleData.title}
        </h3>

        <div className="mt-2 flex items-center gap-2 text-sm text-slate-700">
          <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
          <span>{durationHours} hours estimated</span>
        </div>
      </div>

      <div className="border-t border-slate-100" />

      <div>
        <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
          About this module
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {moduleData.description}
        </p>
      </div>

      {skillsCovered.length > 0 ? (
        <div>
          <p className="inline-flex items-center gap-1 text-xs font-semibold tracking-widest text-indigo-600 uppercase">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            Skills You&apos;ll Learn
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {skillsCovered.map((skill, index) => (
              <span
                key={`${skill.id ?? skill.name}-${index}`}
                className="rounded-full border border-indigo-200 bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700"
              >
                {skill.name}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {moduleData.prerequisites.length > 0 ? (
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Prerequisites
          </p>
          <ul className="mt-2 space-y-1.5">
            {moduleData.prerequisites.map((item, index) => (
              <li key={`${item}-${index}`} className="text-sm text-slate-700">
                <ArrowRight
                  className="mr-1 inline h-3 w-3 text-violet-500"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {resourceUrl ? (
        <button
          type="button"
          onClick={() => window.open(resourceUrl, "_blank")}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-200 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-300"
        >
          Start Module
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
