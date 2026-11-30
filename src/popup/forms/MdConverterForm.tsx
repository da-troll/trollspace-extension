import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "../../lib/api";
import type { CapturePageHtmlResponse, ExtensionMessage } from "../../lib/types";
import { Banner, Button, Field, Input } from "../components/ui";
import { useActiveTab } from "../hooks/useActiveTab";

type Phase =
  | { kind: "idle" }
  | { kind: "capturing" }
  | { kind: "uploading"; filename: string }
  | { kind: "polling"; filename: string; jobId: string; attempt: number }
  | { kind: "ready"; filename: string; markdown: string }
  | { kind: "error"; message: string };

const POLL_INTERVAL_MS = 1500;
const MAX_POLL_ATTEMPTS = 120;

function stripExt(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

function pageFilename(title: string, url: string): string {
  let base = title.trim();
  if (!base) {
    try {
      base = new URL(url).hostname;
    } catch {
      base = "page";
    }
  }
  const safe = base
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return `${safe || "page"}.html`;
}

export function MdConverterForm({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const tab = useActiveTab();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [saveAsNugget, setSaveAsNugget] = useState(false);
  const [nuggetName, setNuggetName] = useState("");
  const [savingNugget, setSavingNugget] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const cancelledRef = useRef(false);

  const canCapturePage = /^(https?|file):\/\//i.test(tab.url);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
    };
  }, []);

  const reset = () => {
    cancelledRef.current = true;
    setFile(null);
    setPhase({ kind: "idle" });
    setSaveAsNugget(false);
    setNuggetName("");
    setSavingNugget(false);
    if (inputRef.current) inputRef.current.value = "";
    cancelledRef.current = false;
  };

  const onPick = (f: File | null) => {
    if (!f) return;
    setFile(f);
    setNuggetName(stripExt(f.name));
    setPhase({ kind: "idle" });
  };

  const pollJob = async (filename: string, jobId: string) => {
    for (let attempt = 1; attempt <= MAX_POLL_ATTEMPTS; attempt++) {
      if (cancelledRef.current) return;
      setPhase({ kind: "polling", filename, jobId, attempt });
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
      if (cancelledRef.current) return;
      try {
        const status = await api.getMarkdownJob(jobId);
        if (status.status === "success" && status.markdown) {
          setPhase({ kind: "ready", filename, markdown: status.markdown });
          return;
        }
        if (status.status === "error") {
          setPhase({
            kind: "error",
            message: status.error ?? "Conversion failed",
          });
          return;
        }
      } catch (err) {
        setPhase({
          kind: "error",
          message:
            err instanceof ApiError ? err.message : "Failed to poll job status",
        });
        return;
      }
    }
    setPhase({
      kind: "error",
      message: "Conversion timed out — try again or use a smaller file",
    });
  };

  const convertFile = async (targetFile: File) => {
    cancelledRef.current = false;
    setPhase({ kind: "uploading", filename: targetFile.name });
    try {
      const res = await api.convertMarkdown(targetFile);
      if (res.source === "inline") {
        setPhase({
          kind: "ready",
          filename: res.filename,
          markdown: res.markdown,
        });
      } else {
        await pollJob(res.filename, res.jobId);
      }
    } catch (err) {
      setPhase({
        kind: "error",
        message: err instanceof ApiError ? err.message : "Conversion failed",
      });
    }
  };

  const convert = async () => {
    if (!file) return;
    await convertFile(file);
  };

  const convertCurrentPage = async () => {
    cancelledRef.current = false;
    setPhase({ kind: "capturing" });
    try {
      const message: ExtensionMessage = { type: "CAPTURE_ACTIVE_TAB_HTML" };
      const res = (await chrome.runtime.sendMessage(message)) as
        | CapturePageHtmlResponse
        | undefined;
      if (cancelledRef.current) return;
      if (!res || !res.ok) {
        setPhase({
          kind: "error",
          message: res?.error ?? "Failed to capture current page",
        });
        return;
      }
      const filename = pageFilename(res.title, res.url);
      setNuggetName(res.title.trim() || stripExt(filename));
      const htmlFile = new File([res.html], filename, { type: "text/html" });
      await convertFile(htmlFile);
    } catch (err) {
      setPhase({
        kind: "error",
        message:
          err instanceof Error ? err.message : "Failed to capture current page",
      });
    }
  };

  const downloadMarkdown = (filename: string, markdown: string) => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${stripExt(filename)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFinish = async () => {
    if (phase.kind !== "ready") return;
    if (saveAsNugget) {
      const name = nuggetName.trim() || stripExt(phase.filename);
      setSavingNugget(true);
      try {
        await api.createNugget({ name, content: phase.markdown });
        onSuccess();
      } catch (err) {
        setPhase({
          kind: "error",
          message:
            err instanceof ApiError ? err.message : "Failed to save nugget",
        });
        setSavingNugget(false);
        return;
      }
      setSavingNugget(false);
    }
    downloadMarkdown(phase.filename, phase.markdown);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0] ?? null;
    onPick(f);
  };

  const busy =
    phase.kind === "capturing" ||
    phase.kind === "uploading" ||
    phase.kind === "polling";

  const statusLabel =
    phase.kind === "capturing"
      ? "Capturing page…"
      : phase.kind === "uploading"
        ? "Uploading…"
        : phase.kind === "polling"
          ? `Converting… ${Math.round((phase.attempt * POLL_INTERVAL_MS) / 1000)}s`
          : null;

  if (phase.kind === "ready") {
    return (
      <div>
        <div className="mb-3">
          <Banner variant="success">Converted {phase.filename}</Banner>
        </div>
        <label className="flex items-center gap-2 mb-3 text-xs text-fg cursor-pointer">
          <input
            type="checkbox"
            checked={saveAsNugget}
            onChange={(e) => setSaveAsNugget(e.target.checked)}
            className="accent-brand"
          />
          Also save to Trollspace as nugget
        </label>
        {saveAsNugget && (
          <Field label="Nugget name">
            <Input
              value={nuggetName}
              onChange={(e) => setNuggetName(e.target.value)}
              placeholder="Nugget name"
            />
          </Field>
        )}
        <Button
          type="button"
          block
          onClick={handleFinish}
          disabled={savingNugget}
        >
          {savingNugget
            ? "Saving…"
            : saveAsNugget
              ? "Save & download"
              : "Download file"}
        </Button>
        <div className="mt-2">
          <Button type="button" block variant="secondary" onClick={reset}>
            Convert another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        onClick={() => !busy && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={
          "h-32 flex items-center justify-center rounded-md border-2 border-dashed text-xs text-center px-3 cursor-pointer transition-colors " +
          (dragOver
            ? "border-brand bg-brand/10 text-fg"
            : "border-bg-border bg-bg-card text-fg-muted hover:border-brand/60 hover:text-fg")
        }
      >
        {file ? (
          <div>
            <div className="text-fg font-medium truncate max-w-[300px]">
              📄 {file.name}
            </div>
            <div className="text-fg-subtle mt-1">Click to choose another</div>
          </div>
        ) : (
          <div>
            <div className="text-base mb-1">↑</div>
            <div>Drop file here or click to select</div>
            <div className="text-[11px] text-fg-subtle mt-1">
              PDF, Office, HTML, CSV, JSON, images, audio &amp; more
            </div>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />

      {phase.kind === "error" && (
        <div className="mt-3">
          <Banner variant="error">{phase.message}</Banner>
        </div>
      )}

      <div className="mt-3">
        {file ? (
          <Button
            type="button"
            block
            onClick={convert}
            disabled={busy}
          >
            {statusLabel ?? "Convert to markdown"}
          </Button>
        ) : (
          <Button
            type="button"
            block
            onClick={convertCurrentPage}
            disabled={!canCapturePage || busy}
            title={
              canCapturePage
                ? `Convert ${tab.title || tab.url} to markdown`
                : "Current page cannot be captured"
            }
          >
            {statusLabel ?? "Convert current page"}
          </Button>
        )}
      </div>
      {file && !busy && phase.kind !== "error" && (
        <div className="mt-2">
          <Button type="button" block variant="ghost" onClick={reset}>
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}
