"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrainCircuit, FileSearch, Route } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const features = [
  {
    title: "Resume Parsing",
    description:
      "Extract capabilities, domain exposure, and project outcomes from resumes in seconds.",
    icon: FileSearch,
  },
  {
    title: "Skill Gap Analysis",
    description:
      "Compare current strengths against role expectations to identify high-impact growth areas.",
    icon: BrainCircuit,
  },
  {
    title: "Adaptive Pathways",
    description:
      "Generate personalized learning modules that evolve with each completed milestone.",
    icon: Route,
  },
];

const steps = [
  { title: "Upload", description: "Add resume and job description documents." },
  { title: "Analyze", description: "AI maps strengths and identifies gaps." },
  {
    title: "Learn",
    description: "Follow a smart pathway tailored to each hire.",
  },
];

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute right-0 top-24 h-96 w-96 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(129,140,248,0.16),transparent_45%),linear-gradient(180deg,rgba(15,23,42,0.75),rgba(2,6,23,1))]" />
      </div>

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-12 md:px-10 lg:py-16">
        <motion.section
          initial="hidden"
          animate="show"
          variants={fadeInUp}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="space-y-8"
        >
          <p className="inline-flex rounded-full border border-indigo-300/30 bg-indigo-400/10 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-indigo-200 uppercase">
            SkillGrid
          </p>

          <div className="max-w-4xl space-y-5">
            <h1 className="text-4xl leading-tight font-semibold sm:text-5xl md:text-6xl">
              Stop Generic Onboarding. Start Smart Learning.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              SkillGrid uses AI-adaptive pathways to transform onboarding into a
              measurable skill acceleration engine for every new hire.
            </p>
          </div>

          <Button
            asChild
            size="lg"
            className="h-11 rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-400"
          >
            <Link href="/onboard">Analyze Your Skills</Link>
          </Button>
        </motion.section>

        <motion.section
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          variants={{ show: { transition: { staggerChildren: 0.12 } } }}
          className="space-y-6"
        >
          <h2 className="text-2xl font-semibold sm:text-3xl">Features</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  variants={fadeInUp}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                >
                  <Card className="h-full border border-indigo-200/20 bg-slate-900/70 backdrop-blur">
                    <CardHeader className="space-y-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/70 to-purple-500/70 text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle className="text-lg text-slate-100">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm leading-6 text-slate-300">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          className="space-y-6"
        >
          <h2 className="text-2xl font-semibold sm:text-3xl">How It Works</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                variants={fadeInUp}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <Card className="h-full border border-white/10 bg-slate-900/60">
                  <CardHeader className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.16em] text-indigo-300 uppercase">
                      Step {index + 1}
                    </p>
                    <CardTitle className="text-lg text-slate-100">
                      {step.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm leading-6 text-slate-300">
                      {step.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </main>
    </div>
  );
}
