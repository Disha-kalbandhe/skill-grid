import { Brain } from "lucide-react";

import type { SkillGap } from "@/types/index";

type ReasoningTraceProps = {
  traces: string[];
  skillGaps: SkillGap[];
};

function findMatchedSkill(trace: string, skillGaps: SkillGap[]) {
  const normalizedTrace = trace.toLowerCase();
  return skillGaps.find((gap) =>
    normalizedTrace.includes(gap.skill.name.toLowerCase()),
  );
}

export default function ReasoningTrace({
  traces,
  skillGaps,
}: ReasoningTraceProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white ring-1 ring-indigo-200 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
        <span className="rounded-lg bg-violet-100 p-2 text-violet-600">
          <Brain className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="font-bold text-slate-900">AI Reasoning Trace</p>
        <span className="ml-auto rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-2.5 py-1 text-xs font-semibold text-white">
          Powered by Llama 3.3-70B
        </span>
      </div>

      {traces.length === 0 ? (
        <div className="py-10 text-center">
          <Brain
            className="mx-auto h-10 w-10 text-violet-200"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm text-slate-500">
            No reasoning trace available
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {traces.map((trace, index) => {
            const matchedGap = findMatchedSkill(trace, skillGaps);

            return (
              <div
                key={`${trace}-${index}`}
                className="flex gap-3 px-5 py-4 transition-all duration-200 hover:bg-indigo-50/40"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">
                  {index + 1}
                </span>

                <div className="flex-1">
                  <p className="text-sm leading-relaxed text-slate-700">
                    {trace}
                  </p>
                  {matchedGap ? (
                    <span className="mt-2 inline-block rounded-full border border-indigo-200 bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {matchedGap.skill.name}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
