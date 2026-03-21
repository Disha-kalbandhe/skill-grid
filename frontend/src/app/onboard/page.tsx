"use client";

import Navbar, { PageLayout } from "@/components/Navbar";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { analyzeDocuments } from "@/lib/api";
import {
  Upload,
  FileText,
  Briefcase,
  ChevronRight,
  X,
  CheckCircle,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export default function OnboardPage() {
  const router = useRouter();

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("paste");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!resumeFile) {
      setError("Please upload your resume");
      return;
    }

    if (!jdText.trim() && !jdFile) {
      setError("Please provide a job description");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await analyzeDocuments(
        resumeFile,
        jdFile || undefined,
        jdText || undefined,
      );

      if (response.success && response.pathway) {
        const sessionId =
          (response.pathway as { session_id?: string; sessionId?: string })
            .session_id ?? response.pathway.sessionId;

        sessionStorage.setItem(
          `pathway_${sessionId}`,
          JSON.stringify(response.pathway),
        );
        router.push("/pathway/" + sessionId);
        return;
      }

      setError(response.error || "Analysis failed. Please try again.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Network error. Is the backend running?";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [resumeFile, jdFile, jdText, router]);

  const onResumeDrop = useCallback((acceptedFiles: File[]) => {
    setResumeFile(acceptedFiles[0] ?? null);
    setError(null);
  }, []);

  const {
    getRootProps: getResumeRootProps,
    getInputProps: getResumeInputProps,
    isDragActive: isResumeDragActive,
  } = useDropzone({
    onDrop: onResumeDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
    maxFiles: 1,
    multiple: false,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: () => {
      setError("Resume must be a PDF or DOCX file up to 10MB.");
    },
  });

  const onJdDrop = useCallback((acceptedFiles: File[]) => {
    setJdFile(acceptedFiles[0] ?? null);
    setError(null);
  }, []);

  const {
    getRootProps: getJdRootProps,
    getInputProps: getJdInputProps,
    isDragActive: isJdDragActive,
  } = useDropzone({
    onDrop: onJdDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    multiple: false,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: () => {
      setError("JD file must be PDF, DOC, DOCX, or TXT up to 10MB.");
    },
  });

  return (
    <PageLayout className="min-h-screen bg-linear-to-br from-slate-50 via-white to-indigo-50/30">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <p className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-500">
            <span>Home</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-indigo-500">Analyze Skills</span>
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Analyze Your{" "}
            <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Profile
            </span>
          </h1>
          <p className="text-slate-600 mt-2 text-base">
            Upload your resume and job description to generate a personalized
            learning pathway.
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 transition-all duration-200 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-md shadow-indigo-50 transition-all duration-200 hover:shadow-lg">
            <div className="-mx-6 -mt-6 mb-6 h-1 rounded-t-xl bg-linear-to-r from-indigo-500 to-violet-500" />
            <div className="flex items-center gap-2 mb-4">
              <span className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                <FileText className="w-5 h-5" />
              </span>
              <h2 className="text-base font-semibold text-slate-900">
                Your Resume
              </h2>
              <span className="ml-auto rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                PDF / DOCX
              </span>
            </div>

            {!resumeFile ? (
              <div
                {...getResumeRootProps()}
                className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
                  isResumeDragActive
                    ? "border-indigo-400 bg-indigo-50"
                    : "border-indigo-200 bg-indigo-50/50 hover:border-indigo-400 hover:bg-indigo-50"
                }`}
              >
                <input {...getResumeInputProps()} />
                <span className="mx-auto w-fit rounded-xl bg-indigo-100 p-3 text-indigo-600">
                  <Upload className="h-6 w-6" />
                </span>
                <p className="text-slate-700 font-semibold mt-3 text-sm">
                  Drag & drop your resume
                </p>
                <p className="mt-1 text-xs font-medium text-indigo-500">
                  or click to browse files
                </p>
                <p className="text-slate-500 text-xs mt-3">
                  Supports PDF, DOCX up to 10MB
                </p>
              </div>
            ) : (
              <div className="border border-green-200 bg-green-50 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {resumeFile.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {(resumeFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={() => setResumeFile(null)}
                  className="text-slate-400 transition-all duration-200 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-md shadow-indigo-50 transition-all duration-200 hover:shadow-lg">
            <div className="-mx-6 -mt-6 mb-6 h-1 rounded-t-xl bg-linear-to-r from-indigo-500 to-violet-500" />
            <div className="flex items-center gap-2 mb-4">
              <span className="rounded-lg bg-violet-100 p-2 text-violet-600">
                <Briefcase className="w-5 h-5" />
              </span>
              <h2 className="text-base font-semibold text-slate-900">
                Job Description
              </h2>
            </div>

            <div className="flex bg-slate-100 rounded-lg p-1 mb-4">
              <button
                onClick={() => setActiveTab("paste")}
                className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-all duration-200 ${
                  activeTab === "paste"
                    ? "bg-white text-indigo-700 shadow-sm font-semibold"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Paste Text
              </button>
              <button
                onClick={() => setActiveTab("upload")}
                className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-all duration-200 ${
                  activeTab === "upload"
                    ? "bg-white text-indigo-700 shadow-sm font-semibold"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Upload File
              </button>
            </div>

            {activeTab === "paste" ? (
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description here including role requirements, responsibilities, and qualifications..."
                className="w-full min-h-55 resize-none rounded-xl border border-indigo-200 bg-white p-4 text-sm leading-relaxed text-slate-700 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            ) : !jdFile ? (
              <div
                {...getJdRootProps()}
                className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
                  isJdDragActive
                    ? "border-indigo-400 bg-indigo-50"
                    : "border-indigo-200 bg-indigo-50/50 hover:border-indigo-400 hover:bg-indigo-50"
                }`}
              >
                <input {...getJdInputProps()} />
                <span className="mx-auto w-fit rounded-xl bg-indigo-100 p-3 text-indigo-600">
                  <Upload className="h-6 w-6" />
                </span>
                <p className="text-slate-700 font-semibold mt-3 text-sm">
                  Drag & drop your JD file
                </p>
                <p className="mt-1 text-xs font-medium text-indigo-500">
                  or click to browse files
                </p>
                <p className="text-slate-500 text-xs mt-3">
                  Supports PDF, DOC, DOCX, TXT up to 10MB
                </p>
              </div>
            ) : (
              <div className="border border-green-200 bg-green-50 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {jdFile.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {(jdFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={() => setJdFile(null)}
                  className="text-slate-400 transition-all duration-200 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            onClick={handleSubmit}
            disabled={isLoading || !resumeFile || (!jdText.trim() && !jdFile)}
            className="flex items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-10 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-200 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                SkillGrid AI is analyzing your profile...
              </>
            ) : (
              "Generate Learning Pathway →"
            )}
          </button>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Your data is processed securely and not stored permanently
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
