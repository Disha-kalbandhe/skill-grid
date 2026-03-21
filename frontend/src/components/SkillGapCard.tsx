import { BarChart2 } from "lucide-react";

import type { SkillGap } from "@/types/index";

type SkillGapCardProps = {
  skillGaps: SkillGap[];
};

function getGapFillClass(gapScore: number) {
  if (gapScore > 0.5) return "bg-gradient-to-r from-red-400 to-rose-500";
  if (gapScore >= 0.25) return "bg-gradient-to-r from-amber-400 to-orange-400";
  return "bg-gradient-to-r from-emerald-400 to-green-500";
}

function getPriorityBadgeClass(priority: SkillGap["priority"]) {
  if (priority === "high") return "bg-red-100 text-red-700 font-semibold";
  if (priority === "medium") {
    return "bg-amber-100 text-amber-700 font-semibold";
  }
  return "bg-emerald-100 text-emerald-700 font-semibold";
}

export default function SkillGapCard({ skillGaps }: SkillGapCardProps) {
  const sortedGaps = [...skillGaps]
    .sort((a, b) => b.gapScore - a.gapScore)
    .slice(0, 8);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white ring-1 ring-indigo-200 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
            <BarChart2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-base font-semibold text-slate-900">
            Skill Gap Analysis
          </p>
        </div>
        <span className="rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
          {skillGaps.length} gaps identified
        </span>
      </div>

      {sortedGaps.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-indigo-50/50 py-10 text-center">
          <BarChart2 className="h-10 w-10 text-indigo-200" aria-hidden="true" />
          <p className="mt-3 text-sm text-slate-500">
            No significant skill gaps found
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {sortedGaps.map((gap) => {
            const fillWidth = `${Math.max(0, Math.min(100, gap.gapScore * 100))}%`;

            return (
              <div
                key={`${gap.skill.id}-${gap.priority}-${gap.gapScore}`}
                className="flex items-center gap-4 px-5 py-4 transition-all duration-200 hover:bg-slate-50"
              >
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {gap.skill.name}
                  </p>
                  <span className="mt-1 inline-block rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700">
                    {gap.skill.category}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-1 text-xs">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-500">
                      {gap.currentLevel}
                    </span>
                    <span className="text-slate-400">-&gt;</span>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-700">
                      {gap.requiredLevel}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200">
                    <div
                      className={`h-2 rounded-full ${getGapFillClass(gap.gapScore)}`}
                      style={{ width: fillWidth }}
                    />
                  </div>
                </div>

                <div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs uppercase tracking-wide ${getPriorityBadgeClass(gap.priority)}`}
                  >
                    {gap.priority}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
