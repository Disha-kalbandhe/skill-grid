"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FileText, Loader2, UploadCloud } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { toast, Toaster } from "sonner";

import { analyzeDocuments } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function OnboardPage() {
  const router = useRouter();

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdTab, setJdTab] = useState<"upload" | "paste">("upload");
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const acceptedResumeTypes = useMemo(
    () => ({
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/msword": [".doc"],
    }),
    [],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept: acceptedResumeTypes,
      maxFiles: 1,
      multiple: false,
      onDropAccepted: (files) => {
        setResumeFile(files[0] ?? null);
      },
      onDropRejected: () => {
        toast.error("Please upload a valid PDF or DOCX resume file.");
      },
    });

  async function onAnalyzeSkills() {
    if (!resumeFile) {
      toast.error("Please upload a resume before analyzing.");
      return;
    }

    const hasJdInput =
      jdTab === "upload" ? Boolean(jdFile) : Boolean(jdText.trim());
    if (!hasJdInput) {
      toast.error("Please upload a JD file or paste JD text.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await analyzeDocuments(
        resumeFile,
        jdTab === "upload" ? (jdFile ?? undefined) : undefined,
        jdTab === "paste" ? jdText.trim() : undefined,
      );
      console.log("Analyze response:", response);

      if (!response.success || !response.pathway) {
        toast.error(response.error || "Analysis failed. Please try again.");
        return;
      }

      const sessionId =
        (response.pathway as { session_id?: string }).session_id ??
        response.pathway.sessionId;

      sessionStorage.setItem(
        `pathway_${sessionId}`,
        JSON.stringify(response.pathway),
      );
      router.push("/pathway/" + sessionId);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to analyze the documents. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-8 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute right-0 top-28 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(129,140,248,0.14),transparent_42%),linear-gradient(180deg,rgba(15,23,42,0.7),rgba(2,6,23,1))]" />
      </div>

      <main className="relative mx-auto w-full max-w-6xl px-6 py-10 md:px-10 md:py-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mb-8 space-y-3"
        >
          <p className="text-xs font-semibold tracking-[0.18em] text-indigo-300 uppercase">
            SkillGrid Onboarding
          </p>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            Upload Your Profile
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Provide your resume and job description so SkillGrid can generate a
            personalized, AI-powered onboarding pathway.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
          >
            <Card className="h-full border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-slate-100">Resume Upload</CardTitle>
                <CardDescription className="text-slate-300">
                  Drag and drop your resume in PDF or DOCX format.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  {...getRootProps()}
                  className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragReject
                      ? "border-red-400/70 bg-red-500/10"
                      : isDragActive
                        ? "border-indigo-300 bg-indigo-500/10"
                        : "border-indigo-200/35 bg-slate-950/70 hover:border-indigo-300/70"
                  }`}
                >
                  <input {...getInputProps()} />
                  <UploadCloud className="mx-auto mb-3 h-8 w-8 text-indigo-300" />
                  <p className="text-sm font-medium text-slate-100">
                    {isDragActive
                      ? "Drop your resume here"
                      : "Drag & drop resume, or click to browse"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Accepted: PDF, DOC, DOCX
                  </p>
                </div>

                {resumeFile ? (
                  <div className="rounded-lg border border-indigo-200/20 bg-slate-950/80 px-3 py-2 text-sm">
                    <p className="font-medium text-slate-100">
                      {resumeFile.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatFileSize(resumeFile.size)}
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          >
            <Card className="h-full border border-indigo-200/20 bg-slate-900/65 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-slate-100">
                  Job Description
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Upload the JD file or paste text for analysis.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs
                  value={jdTab}
                  onValueChange={(value) =>
                    setJdTab(value as "upload" | "paste")
                  }
                >
                  <TabsList className="mb-4 bg-slate-800/80">
                    <TabsTrigger value="upload">Upload JD File</TabsTrigger>
                    <TabsTrigger value="paste">Paste JD Text</TabsTrigger>
                  </TabsList>

                  <TabsContent value="upload" className="space-y-3">
                    <label
                      htmlFor="jd-file"
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-200/35 bg-slate-950/70 px-4 py-4 text-sm text-slate-200 transition hover:border-indigo-300/70"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Choose JD file (PDF, DOC, DOCX, TXT)</span>
                    </label>
                    <input
                      id="jd-file"
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        setJdFile(file);
                      }}
                    />
                    {jdFile ? (
                      <div className="rounded-lg border border-indigo-200/20 bg-slate-950/80 px-3 py-2 text-sm">
                        <p className="font-medium text-slate-100">
                          {jdFile.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatFileSize(jdFile.size)}
                        </p>
                      </div>
                    ) : null}
                  </TabsContent>

                  <TabsContent value="paste" className="space-y-3">
                    <Textarea
                      value={jdText}
                      onChange={(event) => setJdText(event.target.value)}
                      placeholder="Paste the full job description here..."
                      className="min-h-44 border-indigo-200/30 bg-slate-950/70 text-slate-100 placeholder:text-slate-400"
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: 0.15 }}
          className="mt-8 flex flex-col items-start gap-3"
        >
          <Button
            type="button"
            size="lg"
            disabled={isSubmitting}
            onClick={onAnalyzeSkills}
            className="h-11 rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-400 disabled:bg-indigo-500/70"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                AI is analyzing your profile...
              </span>
            ) : (
              "Analyze Skills"
            )}
          </Button>
        </motion.div>
      </main>

      <Toaster position="top-right" richColors closeButton theme="dark" />
    </div>
  );
}
