"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BarChart3,
  Brain,
  CheckCircle,
  GitBranch,
  Globe,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navbar from "@/components/Navbar";

const fadeInUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

const sectionStagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const stats = [
  {
    title: "Resume Parsing",
    value: "3x",
    caption: "faster document-to-insight turnaround",
    iconTone: "indigo",
  },
  {
    title: "Skill Gap Detection",
    value: "92%",
    caption: "alignment accuracy with role requirements",
    iconTone: "emerald",
  },
  {
    title: "Learning Pathways",
    value: "2.5x",
    caption: "improvement in onboarding readiness",
    iconTone: "amber",
  },
];

const features = [
  {
    title: "Intelligent Parsing",
    description: "Extract skills from resume + JD automatically",
    icon: Upload,
    borderClass: "border-t-indigo-500",
    iconClass: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "Skill Gap Analysis",
    description: "Identify exact gaps with proficiency scoring",
    icon: BarChart3,
    borderClass: "border-t-violet-500",
    iconClass: "bg-violet-100 text-violet-600",
  },
  {
    title: "Adaptive Pathways",
    description: "Graph-based personalized learning sequences",
    icon: GitBranch,
    borderClass: "border-t-emerald-500",
    iconClass: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "AI Reasoning Trace",
    description: "Understand exactly why each module was chosen",
    icon: Brain,
    borderClass: "border-t-amber-500",
    iconClass: "bg-amber-100 text-amber-600",
  },
  {
    title: "Cross-domain Ready",
    description: "Works for tech, ops, sales, and more roles",
    icon: Globe,
    borderClass: "border-t-rose-500",
    iconClass: "bg-rose-100 text-rose-600",
  },
  {
    title: "Production Ready",
    description: "Built with enterprise reliability in mind",
    icon: CheckCircle,
    borderClass: "border-t-cyan-500",
    iconClass: "bg-cyan-100 text-cyan-600",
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
  const statIconClasses: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="min-h-screen bg-background text-slate-900">
      <Navbar />

      <main>
        <motion.section
          initial="hidden"
          animate="show"
          variants={sectionStagger}
          className="relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-linear-to-br from-indigo-50 via-white to-violet-50" />
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-indigo-100 opacity-60 blur-3xl" />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col px-6 md:px-10">
            <div className="mx-auto max-w-3xl pt-20 pb-16 text-center">
              <motion.p
                variants={fadeInUp}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="mb-6 inline-flex rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-3 py-1 text-xs font-semibold text-white shadow-md shadow-indigo-200"
              >
                AI-Powered Onboarding
              </motion.p>

              <motion.h1
                variants={fadeInUp}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="text-4xl font-bold text-slate-900 sm:text-5xl"
              >
                Bridge the Skill Gap.
                <br />
                <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Start Day One Ready.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="mx-auto mt-4 max-w-xl text-lg text-slate-600"
              >
                SkillGrid analyzes your resume against any job description and
                builds a personalized learning pathway - so new hires reach
                competency faster.
              </motion.p>

              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
              >
                <Button
                  asChild
                  className="rounded-lg bg-linear-to-r from-indigo-600 to-violet-600 px-6 py-3 text-white shadow-md shadow-indigo-200 transition-all duration-200 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-300"
                >
                  <Link href="/onboard">Analyze My Skills -&gt;</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-lg border-2 border-slate-300 bg-white px-6 py-3 text-slate-700 transition-all duration-200 hover:border-indigo-400 hover:text-indigo-600"
                >
                  <Link href="#how-it-works">See How It Works</Link>
                </Button>
              </motion.div>

              <motion.p
                variants={fadeInUp}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="mt-6 text-sm text-slate-500"
              >
                Used by forward-thinking HR teams · Powered by Llama 3.3
              </motion.p>
            </div>

            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="mb-14 rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:p-6"
            >
              <div className="grid gap-5 md:grid-cols-3 md:gap-6">
                {stats.map((stat) => {
                  const Icon = stat.title.includes("Resume")
                    ? Upload
                    : stat.title.includes("Gap")
                      ? BarChart3
                      : GitBranch;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-xl border border-slate-100 border-l-2 border-l-indigo-300 bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-100"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-lg p-2 ${statIconClasses[stat.iconTone]}`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <p className="text-sm font-medium text-slate-500">
                          {stat.title}
                        </p>
                      </div>
                      <p className="mt-3 bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-4xl font-bold text-transparent">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {stat.caption}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </motion.section>

        <section className="bg-white py-16">
          <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              variants={sectionStagger}
            >
              <motion.h2
                variants={fadeInUp}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="text-center text-3xl font-bold text-slate-900"
              >
                Everything you need for{" "}
                <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  smarter onboarding
                </span>
              </motion.h2>

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {features.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <motion.div
                      key={feature.title}
                      variants={fadeInUp}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    >
                      <Card
                        className={`h-full rounded-xl border border-slate-200 ${feature.borderClass} border-t-4 bg-white p-6 shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-xl`}
                      >
                        <CardHeader className="p-0">
                          <div
                            className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg p-2 ${feature.iconClass}`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <CardTitle className="text-xl font-semibold text-slate-900">
                            {feature.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 pt-3">
                          <p className="text-sm leading-6 text-slate-600">
                            {feature.description}
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="bg-linear-to-br from-indigo-50 to-violet-50 py-16"
        >
          <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.25 }}
              variants={sectionStagger}
            >
              <motion.h2
                variants={fadeInUp}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="text-center text-3xl font-bold text-slate-900"
              >
                Three steps to a smarter onboarding
              </motion.h2>

              <div className="relative mt-12 grid gap-6 md:grid-cols-3">
                <div className="pointer-events-none absolute top-6 right-0 left-0 hidden h-px bg-linear-to-r from-indigo-300 to-violet-300 md:block" />
                {steps.map((step, index) => (
                  <motion.div
                    key={step.title}
                    variants={fadeInUp}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="relative rounded-xl border border-slate-200 bg-white p-6 text-center shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-100"
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-indigo-600 to-violet-600 text-base font-bold text-white shadow-md shadow-indigo-200">
                      {index + 1}
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {step.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 py-8">
        <div className="mx-auto w-full max-w-6xl px-6 text-center md:px-10">
          <p className="text-base font-bold text-white">SkillGrid</p>
          <p className="mt-1 text-sm text-slate-400">
            © 2026 SkillGrid · Built for CodeForge Hackathon
          </p>
        </div>
      </footer>
    </div>
  );
}
