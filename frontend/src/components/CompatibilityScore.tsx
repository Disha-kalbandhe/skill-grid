"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Sparkles, Zap } from "lucide-react";

type CompatibilityScoreProps = {
  score: number;
  label: string;
  color: "emerald" | "indigo" | "amber" | "red";
  matchedSkills: string[];
  missingSkills: string[];
  totalRequired: number;
  candidateName: string;
  targetRole: string;
};

const RING_CIRCUMFERENCE = 251.2;

const labelBadgeClassByColor: Record<CompatibilityScoreProps["color"], string> =
  {
    emerald: "bg-emerald-400/30 text-emerald-100 border border-emerald-400/40",
    indigo: "bg-indigo-400/30 text-indigo-100 border border-indigo-400/40",
    amber: "bg-amber-400/30 text-amber-100 border border-amber-400/40",
    red: "bg-red-400/30 text-red-100 border border-red-400/40",
  };

const progressFillClassByColor: Record<
  CompatibilityScoreProps["color"],
  string
> = {
  emerald: "bg-linear-to-r from-emerald-400 to-emerald-500",
  indigo: "bg-linear-to-r from-indigo-500 to-violet-500",
  amber: "bg-linear-to-r from-amber-400 to-orange-400",
  red: "bg-linear-to-r from-red-400 to-rose-500",
};

function clampScore(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export default function CompatibilityScore({
  score,
  label,
  color,
  matchedSkills,
  missingSkills,
  totalRequired,
  candidateName,
  targetRole,
}: CompatibilityScoreProps) {
  const targetScore = useMemo(() => clampScore(score), [score]);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    let animationFrame = 0;
    const durationMs = 1500;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const nextValue = targetScore * progress;

      setAnimatedScore(nextValue);

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, [targetScore]);

  const roundedScore = Math.round(animatedScore);
  const strokeDashoffset =
    RING_CIRCUMFERENCE - (animatedScore / 100) * RING_CIRCUMFERENCE;

  const matchedCount = Math.max(
    0,
    Math.min(totalRequired, totalRequired - missingSkills.length),
  );

  const visibleMatchedSkills = matchedSkills.slice(0, 5);
  const hiddenMatchedCount = Math.max(0, matchedSkills.length - 5);

  const visibleMissingSkills = missingSkills.slice(0, 5);
  const hiddenMissingCount = Math.max(0, missingSkills.length - 5);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
      <div className="bg-linear-to-br from-indigo-600 to-violet-700 p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-indigo-200 uppercase">
              Resume Match Score
            </p>
            <p className="mt-2 text-6xl font-extrabold text-white">
              {roundedScore}%
            </p>
            <span
              className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${labelBadgeClassByColor[color]}`}
            >
              {label}
            </span>
          </div>

          <div className="shrink-0">
            <svg viewBox="0 0 100 100" width={100} height={100}>
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#ffffff20"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#ffffff"
                strokeWidth="8"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
              <text
                x="50"
                y="54"
                textAnchor="middle"
                className="fill-white text-sm font-bold"
              >
                {roundedScore}%
              </text>
            </svg>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Skills Matched
          </p>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all duration-1000 ease-out ${progressFillClassByColor[color]}`}
              style={{ width: `${roundedScore}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {matchedCount} of {totalRequired} skills matched
          </p>
        </div>

        {matchedSkills.length > 0 ? (
          <div>
            <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-emerald-600 uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Already Proficient
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {visibleMatchedSkills.map((skill) => (
                <span
                  key={`matched-${skill}`}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                >
                  {skill}
                </span>
              ))}
              {hiddenMatchedCount > 0 ? (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  +{hiddenMatchedCount} more
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {missingSkills.length > 0 ? (
          <div>
            <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-amber-600 uppercase">
              <Zap className="h-3.5 w-3.5" />
              Needs Development
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {visibleMissingSkills.map((skill) => (
                <span
                  key={`missing-${skill}`}
                  className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"
                >
                  {skill}
                </span>
              ))}
              {hiddenMissingCount > 0 ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                  +{hiddenMissingCount} more
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-600">
            <span className="font-semibold text-slate-700">
              {candidateName}
            </span>{" "}
            -&gt;{" "}
            <span className="font-semibold text-slate-700">{targetRole}</span>
          </p>
          <p className="flex items-center gap-1 text-xs text-slate-400">
            <Sparkles className="h-3 w-3 text-indigo-400" />
            Powered by SkillGrid AI
          </p>
        </div>
      </div>
    </div>
  );
}
