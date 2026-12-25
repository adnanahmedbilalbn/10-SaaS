"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { ProgressPipeline } from "@/components/ProgressPipeline";
import type { ProcessingStep, MeetingType } from "@/types";
import { Upload, FileText, X } from "lucide-react";

const ACCEPTED_FILES = ".mp3,.mp4,.m4a,.wav,.mov";

const PIPELINE_STEPS: Omit<ProcessingStep, "status" | "progress">[] = [
  { id: 1, label: "Uploading file..." },
  { id: 2, label: "Transcribing with Whisper..." },
  { id: 3, label: "Extracting requirements..." },
  { id: 4, label: "Generating diagrams..." },
  { id: 5, label: "Building spec document..." },
];

export default function UploadPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"file" | "transcript">("file");
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [projectName, setProjectName] = useState("");
  const [meetingType, setMeetingType] = useState<MeetingType>("planning");
  const [attendees, setAttendees] = useState("");
  const [processing, setProcessing] = useState(false);
  const [steps, setSteps] = useState<ProcessingStep[]>([]);

  useEffect(() => {
    if (!processing) return;

    let currentStep = 0;

    const createAndRedirect = async () => {
      const meRes = await fetch("/api/auth/me");
      const meData = meRes.ok ? await meRes.json() : null;
      const isDemo = meData?.user?.is_demo;

      if (isDemo) {
        router.push("/project/proj-001/spec");
        return;
      }

      const transcriptSegments = transcript
        ? transcript.split("\n").filter(Boolean).map((line, i) => ({
            timestamp: `00:0${i}:00`,
            speaker: "Speaker",
            text: line,
          }))
        : [];

      const name = projectName || fileName?.replace(/\.[^.]+$/, "") || "New Project";
      let spec = {
        overview: `Engineering spec generated from ${name}.`,
        functionalRequirements: [
          { id: "REQ-001", priority: "P0" as const, description: "Core requirement extracted from meeting" },
        ],
        userStories: [],
        dataEntities: [],
        apiEndpoints: [],
        openQuestions: [],
        decisions: [],
        outOfScope: [],
        diagrams: [
          {
            id: "diag-new",
            title: "Main Flow",
            mermaidCode: `flowchart TD\n    A[Start] --> B[Process]\n    B --> C[End]`,
          },
        ],
      };

      if (transcript.trim()) {
        const specRes = await fetch("/api/extract-spec", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript, projectName: name }),
        });
        if (specRes.ok) {
          const specData = await specRes.json();
          if (specData.spec) spec = specData.spec;
        }
      }

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          fileName: fileName || "transcript.txt",
          meetingType,
          attendees: attendees ? attendees.split(",").map((a) => a.trim()) : [],
          status: "spec_ready",
          duration: "00:00",
          transcript: transcriptSegments,
          spec,
        }),
      });

      const data = res.ok ? await res.json() : null;
      router.push(data?.project ? `/project/${data.project.id}/spec` : "/dashboard");
    };

    const interval = setInterval(() => {
      setSteps((prev) => {
        const updated = [...prev];
        if (currentStep > 0) {
          updated[currentStep - 1] = { ...updated[currentStep - 1], status: "done", progress: 100 };
        }
        if (currentStep < PIPELINE_STEPS.length) {
          updated[currentStep] = {
            ...PIPELINE_STEPS[currentStep],
            status: "active",
            progress: 0,
          };
          return updated;
        }
        return updated;
      });

      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(progressInterval);
          currentStep++;
          if (currentStep > PIPELINE_STEPS.length) {
            clearInterval(interval);
            setTimeout(() => createAndRedirect(), 800);
          }
        }
        setSteps((prev) => {
          const updated = [...prev];
          if (updated[currentStep]) {
            updated[currentStep] = { ...updated[currentStep], progress: Math.min(Math.round(progress), 100) };
          }
          return updated;
        });
      }, 300);

      return () => clearInterval(progressInterval);
    }, 2500);

    return () => clearInterval(interval);
  }, [processing, router, projectName, fileName, meetingType, attendees, transcript]);

  const handleStart = () => {
    setProcessing(true);
    setSteps([{ ...PIPELINE_STEPS[0], status: "active", progress: 0 }]);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setFileName(file.name);
      setProjectName(file.name.replace(/\.[^.]+$/, ""));
    }
  };

  return (
    <AppLayout>
      <TopBar title="New Project" subtitle="Upload a meeting recording or paste a transcript" />

      <div className="mx-auto max-w-3xl p-8">
        {!processing ? (
          <>
            {/* Mode toggle */}
            <div className="mb-6 flex gap-2">
              <button
                onClick={() => setMode("file")}
                className={`flex items-center gap-2 rounded-card border px-4 py-2 text-sm font-medium transition-all ${
                  mode === "file" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted"
                }`}
              >
                <Upload size={16} /> Upload File
              </button>
              <button
                onClick={() => setMode("transcript")}
                className={`flex items-center gap-2 rounded-card border px-4 py-2 text-sm font-medium transition-all ${
                  mode === "transcript" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted"
                }`}
              >
                <FileText size={16} /> Paste Transcript
              </button>
            </div>

            {mode === "file" ? (
              <div
                className={`card mb-6 flex flex-col items-center justify-center border-2 border-dashed p-12 transition-all ${
                  dragging ? "border-accent bg-accent/5" : "border-border"
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleFileDrop}
              >
                {fileName ? (
                  <div className="flex items-center gap-3">
                    <FileText size={24} className="text-accent" />
                    <div>
                      <p className="font-medium text-ink">{fileName}</p>
                      <button onClick={() => setFileName(null)} className="mt-1 flex items-center gap-1 text-xs text-muted hover:text-accent">
                        <X size={12} /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={40} className="mb-4 text-accent" />
                    <p className="text-lg font-medium text-ink">Drop your audio or video file here</p>
                    <p className="mt-2 font-mono text-xs text-muted">
                      mp3, mp4, m4a, wav, mov — up to 2GB
                    </p>
                    <label className="btn-secondary mt-6 cursor-pointer text-sm">
                      Browse Files
                      <input
                        type="file"
                        accept={ACCEPTED_FILES}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setFileName(file.name);
                            setProjectName(file.name.replace(/\.[^.]+$/, ""));
                          }
                        }}
                      />
                    </label>
                  </>
                )}
              </div>
            ) : (
              <div className="card mb-6 p-4">
                <label className="mb-2 block font-mono text-xs text-muted">TRANSCRIPT</label>
                <textarea
                  className="input-field min-h-[200px] resize-y font-mono text-sm"
                  placeholder="Paste your meeting transcript here..."
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                />
              </div>
            )}

            {/* Meeting context */}
            <div className="card mb-6 space-y-4 p-6">
              <h3 className="font-semibold text-ink">Meeting Context <span className="text-muted font-normal">(optional)</span></h3>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-muted">PROJECT NAME</label>
                <input
                  className="input-field"
                  placeholder="e.g. Checkout Redesign"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-muted">MEETING TYPE</label>
                <select
                  className="input-field"
                  value={meetingType}
                  onChange={(e) => setMeetingType(e.target.value as MeetingType)}
                >
                  <option value="discovery">Discovery</option>
                  <option value="planning">Planning</option>
                  <option value="design">Design</option>
                  <option value="retrospective">Retrospective</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-muted">ATTENDEES</label>
                <input
                  className="input-field"
                  placeholder="Sarah Chen, Marcus Webb, Priya Patel"
                  value={attendees}
                  onChange={(e) => setAttendees(e.target.value)}
                />
              </div>
            </div>

            <button
              onClick={handleStart}
              disabled={mode === "file" ? !fileName : !transcript.trim()}
              className="btn-primary w-full py-3.5 text-base"
            >
              Process Meeting
            </button>
          </>
        ) : (
          <div>
            <h3 className="mb-6 text-lg font-semibold text-ink">Processing Pipeline</h3>
            <ProgressPipeline steps={steps} />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
