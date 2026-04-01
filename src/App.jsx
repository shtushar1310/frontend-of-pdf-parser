import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { API_BASE_URL, SUMMARY_PROMPT, analyzePdf, checkBackend, createQuestionPrompt } from "./lib/api";

const suggestedQuestions = [
  "What is the main purpose of this document?",
  "List the most important dates or deadlines mentioned.",
  "What decisions or action items does this PDF contain?",
];

const techStrip = ["FastAPI", "Groq", "OCR Fallback", "React", "Tailwind"];

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function isPdfFile(file) {
  return Boolean(file && (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")));
}

function Panel({ children, className = "" }) {
  return (
    <section className={`relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(12,14,20,0.92),rgba(8,10,16,0.86))] shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-xl ${className}`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      <div className="relative">{children}</div>
    </section>
  );
}

function StatusBadge({ state }) {
  const classes =
    state === "online"
      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
      : state === "offline"
        ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
        : "border-amber-300/30 bg-amber-300/10 text-amber-100";
  const label = state === "online" ? "Backend Online" : state === "offline" ? "Backend Offline" : "Checking API";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] ${classes}`}>
      <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
      <p className="text-[11px] uppercase tracking-[0.26em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

export default function App() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ state: "checking", message: "Checking backend connection...", endpoints: [] });
  const [summary, setSummary] = useState("");
  const [question, setQuestion] = useState("");
  const [qaHistory, setQaHistory] = useState([]);
  const [activeAction, setActiveAction] = useState("");
  const [error, setError] = useState("");

  const isBackendOnline = backendStatus.state === "online";
  const isSubmitting = activeAction !== "";
  const selectedFileMeta = useMemo(() => {
    if (!selectedFile) return null;
    return {
      name: selectedFile.name,
      size: formatFileSize(selectedFile.size),
      lastModified: new Date(selectedFile.lastModified).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    };
  }, [selectedFile]);

  async function refreshBackendStatus(signal) {
    setBackendStatus((current) => ({ state: "checking", message: "Checking backend connection...", endpoints: current.endpoints ?? [] }));
    try {
      const data = await checkBackend(signal);
      setBackendStatus({ state: "online", message: data.message ?? "AI PDF Parser is running.", endpoints: data.endpoints ?? [] });
    } catch (backendError) {
      if (signal?.aborted) return;
      setBackendStatus({ state: "offline", message: backendError.message || "Could not reach the backend API.", endpoints: [] });
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    refreshBackendStatus(controller.signal);
    return () => controller.abort();
  }, []);

  function handleFileSelection(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    if (!isPdfFile(file)) {
      setError("Please choose a valid PDF file before running the parser.");
      return;
    }
    setSelectedFile(file);
    setSummary("");
    setQaHistory([]);
    setQuestion("");
    setError("");
  }

  function handleInputChange(event) {
    handleFileSelection(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragActive(false);
    handleFileSelection(event.dataTransfer.files);
  }

  async function handleGenerateSummary() {
    if (!selectedFile) return setError("Choose a PDF first so the backend has a document to analyze.");
    if (!isBackendOnline) return setError("The backend is offline right now. Bring FastAPI up, then try again.");
    setError("");
    setActiveAction("summary");
    try {
      const data = await analyzePdf({ file: selectedFile, prompt: SUMMARY_PROMPT });
      setSummary(data.result);
    } catch (requestError) {
      setError(requestError.message || "The backend could not generate a summary.");
    } finally {
      setActiveAction("");
    }
  }

  async function handleAskQuestion(event) {
    event?.preventDefault();
    if (!selectedFile) return setError("Upload a PDF before asking the document a question.");
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) return setError("Write a question first so the backend knows what to answer.");
    if (!isBackendOnline) return setError("The backend is offline right now. Bring FastAPI up, then try again.");
    setError("");
    setActiveAction("question");
    try {
      const data = await analyzePdf({ file: selectedFile, prompt: createQuestionPrompt(trimmedQuestion) });
      startTransition(() => {
        setQaHistory((currentHistory) => [
          { id: crypto.randomUUID(), question: trimmedQuestion, answer: data.result, createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
          ...currentHistory,
        ]);
      });
      setQuestion("");
    } catch (requestError) {
      setError(requestError.message || "The backend could not answer that question.");
    } finally {
      setActiveAction("");
    }
  }

  return (
    <div className="app-grid-shell min-h-screen text-slate-50">
      <div className="hero-glow hero-glow--left" aria-hidden="true" />
      <div className="hero-glow hero-glow--right" aria-hidden="true" />
      <div className="hero-glow hero-glow--bottom" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <header className="sticky top-4 z-30 mb-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/10 bg-black/45 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl">
            <div className="flex items-center gap-2 font-['Sora'] text-sm font-semibold text-emerald-400">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10">P</span>
              <span>PDF Index</span>
            </div>
            <nav className="hidden items-center gap-6 md:flex">
              <a href="#upload" className="text-sm text-slate-300 transition hover:text-white">Upload</a>
              <a href="#summary" className="text-sm text-slate-300 transition hover:text-white">Summary</a>
              <a href="#history" className="text-sm text-slate-300 transition hover:text-white">History</a>
              <a href={`${API_BASE_URL}/docs`} className="text-sm text-slate-300 transition hover:text-white">Docs</a>
            </nav>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 shadow-[0_12px_30px_rgba(34,197,94,0.28)] transition hover:brightness-110"
            >
              Upload PDF
            </button>
          </div>
        </header>

        {error ? (
          <div className="mx-auto mb-6 w-full max-w-6xl rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100" role="alert">
            {error}
          </div>
        ) : null}

        <main className="space-y-14">
          <section className="mx-auto flex max-w-5xl flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-300">
              <span className="text-amber-300">▲</span>
              <span>AI-powered PDF summary and grounded Q&amp;A</span>
            </div>
            <h1 className="mt-8 max-w-4xl font-['Sora'] text-4xl font-semibold tracking-tight text-white sm:text-6xl lg:text-[4.5rem] lg:leading-[1.02]">
              The AI PDF workspace your product actually needs.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              A clean dark interface inspired by modern SaaS landing pages, while keeping the same backend behavior you already built for upload, summarization, and question answering.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#upload" className="inline-flex min-h-12 items-center justify-center rounded-full bg-emerald-500 px-6 text-sm font-semibold text-emerald-950 shadow-[0_16px_36px_rgba(34,197,94,0.28)] transition hover:brightness-110">Get Started</a>
              <a href="#summary" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-semibold text-white transition hover:bg-white/[0.08]">View Summary Area</a>
            </div>
          </section>

          <section className="mx-auto w-full max-w-6xl">
            <Panel className="float-panel p-4 sm:p-6">
              <div className="rounded-[24px] border border-white/8 bg-black/35 p-4 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                    <span className="h-3 w-3 rounded-full bg-amber-300/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="h-3 w-28 rounded-full bg-white/8" />
                </div>

                <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
                  <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Workspace</p>
                    <div className="mt-5 space-y-3">
                      <div className="h-3 w-24 rounded-full bg-white/10" />
                      <div className="h-3 w-32 rounded-full bg-white/7" />
                      <div className="h-3 w-20 rounded-full bg-white/7" />
                    </div>
                    <div className="mt-8 space-y-3">
                      <div className="rounded-2xl border border-white/8 bg-black/30 p-3">
                        <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Status</p>
                        <div className="mt-2"><StatusBadge state={backendStatus.state} /></div>
                      </div>
                      <div className="rounded-2xl border border-white/8 bg-black/30 p-3">
                        <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Selected File</p>
                        <p className="mt-2 truncate text-sm font-medium text-white">{selectedFileMeta ? selectedFileMeta.name : "No PDF selected"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Metric label="Summary" value={summary ? "Ready" : "Waiting"} />
                      <Metric label="Questions" value={`${qaHistory.length} asked`} />
                      <Metric label="Endpoint" value="/analyze" />
                    </div>
                    <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
                      <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live Summary Preview</p>
                        {summary ? (
                          <div className="mt-4 max-h-52 overflow-y-auto text-sm leading-7 text-slate-200">{summary}</div>
                        ) : (
                          <div className="mt-4 space-y-3">
                            <div className="h-3 w-full rounded-full bg-white/8" />
                            <div className="h-3 w-[88%] rounded-full bg-white/8" />
                            <div className="h-3 w-[72%] rounded-full bg-white/8" />
                            <div className="h-3 w-[82%] rounded-full bg-white/8" />
                          </div>
                        )}
                      </div>
                      <div className="rounded-[22px] border border-emerald-400/15 bg-emerald-500/10 p-4">
                        <p className="text-xs uppercase tracking-[0.28em] text-emerald-200/70">Prompt Mode</p>
                        <p className="mt-3 text-lg font-semibold text-white">{activeAction === "question" ? "Answering a question" : "Ready for analysis"}</p>
                        <p className="mt-3 text-sm leading-7 text-emerald-50/80">{question.trim() ? createQuestionPrompt(question.trim()) : SUMMARY_PROMPT}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Panel>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {techStrip.map((item) => (
                <div key={item} className="rounded-2xl border border-white/8 bg-black/30 px-4 py-4 text-center text-sm text-slate-300">{item}</div>
              ))}
            </div>
          </section>

          <section id="upload" className="mx-auto grid w-full max-w-6xl gap-6 xl:grid-cols-[1fr_1fr]">
            <Panel className="p-6 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-300/80">Upload</p>
              <h2 className="mt-3 font-['Sora'] text-2xl font-semibold tracking-tight text-white sm:text-3xl">Drop a PDF and keep it active</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">This section keeps your existing upload and summary actions, just styled closer to the reference design.</p>
              <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" onChange={handleInputChange} className="hidden" />

              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`mt-6 rounded-[26px] border border-dashed p-6 transition ${dragActive ? "border-emerald-400/60 bg-emerald-500/10" : "border-white/12 bg-white/[0.03] hover:border-white/22 hover:bg-white/[0.05]"}`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-['Sora'] text-xl font-semibold text-white">Drag and drop a PDF here</p>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-slate-400">Large OCR-heavy documents may take a bit longer, but the action flow remains the same.</p>
                  </div>
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.1]">Browse PDF</button>
                </div>
              </div>

              <div className="mt-5 rounded-[24px] border border-white/8 bg-black/30 p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Selected file</p>
                {selectedFileMeta ? (
                  <div className="mt-4">
                    <p className="truncate text-lg font-semibold text-white">{selectedFileMeta.name}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                      <span>{selectedFileMeta.size}</span>
                      <span className="text-slate-600">/</span>
                      <span>Last updated {selectedFileMeta.lastModified}</span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm leading-7 text-slate-400">No PDF selected yet. Pick one to unlock summary and Q&amp;A actions.</p>
                )}
              </div>

              <button
                type="button"
                onClick={handleGenerateSummary}
                disabled={!selectedFile || !isBackendOnline || isSubmitting}
                className="mt-5 inline-flex min-h-13 items-center justify-center rounded-full bg-emerald-500 px-6 text-sm font-semibold text-emerald-950 shadow-[0_16px_34px_rgba(34,197,94,0.24)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {activeAction === "summary" ? "Generating summary..." : "Generate Summary"}
              </button>
            </Panel>

            <Panel className="p-6 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-300/80">Ask</p>
              <h2 className="mt-3 font-['Sora'] text-2xl font-semibold tracking-tight text-white sm:text-3xl">Ask document-specific questions</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">The prompt changes, but the endpoint and request pattern are the same.</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {suggestedQuestions.map((suggestedQuestion) => (
                  <button
                    key={suggestedQuestion}
                    type="button"
                    onClick={() => {
                      setQuestion(suggestedQuestion);
                      setError("");
                    }}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-200 transition hover:bg-white/[0.08]"
                  >
                    {suggestedQuestion}
                  </button>
                ))}
              </div>

              <form className="mt-5 space-y-4" onSubmit={handleAskQuestion}>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-white">Your question</span>
                  <textarea
                    value={question}
                    onChange={(event) => {
                      setQuestion(event.target.value);
                      if (error) setError("");
                    }}
                    onKeyDown={(event) => {
                      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") handleAskQuestion(event);
                    }}
                    rows={6}
                    placeholder="Example: What are the key findings in this PDF?"
                    className="w-full rounded-[24px] border border-white/10 bg-black/30 px-4 py-4 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/40 focus:bg-black/40"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">Tip: press Ctrl/Cmd + Enter to submit quickly.</p>
                  <button
                    type="submit"
                    disabled={!selectedFile || !isBackendOnline || isSubmitting || !question.trim()}
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10 px-5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/16 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {activeAction === "question" ? "Finding answer..." : "Ask the PDF"}
                  </button>
                </div>
              </form>
            </Panel>
          </section>

          <section id="summary" className="mx-auto grid w-full max-w-6xl gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <Panel className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-300/80">Summary</p>
                  <h2 className="mt-3 font-['Sora'] text-2xl font-semibold tracking-tight text-white sm:text-3xl">Document summary</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">Rendered from the same backend response, now inside a cleaner product-style reading panel.</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-slate-300">{summary ? "Ready" : "Waiting"}</span>
              </div>

              <div className="mt-6 rounded-[24px] border border-white/8 bg-black/30 p-5">
                {summary ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-emerald-100">Generated Prompt</span>
                      <span className="text-sm text-slate-400">{SUMMARY_PROMPT}</span>
                    </div>
                    <div className="max-h-[30rem] overflow-y-auto pr-2 text-sm leading-8 whitespace-pre-wrap text-slate-100">{summary}</div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="font-['Sora'] text-lg font-semibold text-white">No summary yet.</p>
                    <p className="max-w-2xl text-sm leading-7 text-slate-400">Select a PDF and run the summary action. The backend still extracts text, falls back to OCR when needed, and returns the result for display here.</p>
                  </div>
                )}
              </div>
            </Panel>

            <Panel className="p-6 sm:p-7">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-300/80">Backend</p>
                <h2 className="mt-3 font-['Sora'] text-2xl font-semibold tracking-tight text-white sm:text-3xl">Live connection overview</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">A more polished presentation of the same health-check information.</p>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-[24px] border border-white/8 bg-black/30 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <StatusBadge state={backendStatus.state} />
                    <button
                      type="button"
                      onClick={() => refreshBackendStatus()}
                      disabled={backendStatus.state === "checking"}
                      className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.08] disabled:cursor-wait disabled:opacity-60"
                    >
                      {backendStatus.state === "checking" ? "Checking..." : "Recheck"}
                    </button>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-300">{backendStatus.message}</p>
                </div>

                <div className="rounded-[24px] border border-white/8 bg-black/30 p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Base URL</p>
                  <p className="mt-3 text-sm font-semibold text-white">{API_BASE_URL}</p>
                </div>

                <div className="rounded-[24px] border border-white/8 bg-black/30 p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Endpoints</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {backendStatus.endpoints.length > 0 ? (
                      backendStatus.endpoints.map((endpoint) => (
                        <span key={endpoint} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-200">{endpoint}</span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500">Endpoints will appear here after the backend responds.</span>
                    )}
                  </div>
                </div>
              </div>
            </Panel>
          </section>

          <section id="history" className="mx-auto w-full max-w-6xl">
            <Panel className="p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-300/80">History</p>
                  <h2 className="mt-3 font-['Sora'] text-2xl font-semibold tracking-tight text-white sm:text-3xl">Session answers</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">The same transient Q&amp;A history, styled like a product activity feed.</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-slate-300">{qaHistory.length} saved</span>
              </div>

              {qaHistory.length > 0 ? (
                <div className="mt-6 grid gap-4">
                  {qaHistory.map((entry) => (
                    <article key={entry.id} className="rounded-[24px] border border-white/8 bg-black/30 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-300/75">Question</p>
                        <span className="text-xs text-slate-500">{entry.createdAt}</span>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-white">{entry.question}</p>
                      <div className="mt-4 border-t border-white/8 pt-4 text-sm leading-7 whitespace-pre-wrap text-slate-200">{entry.answer}</div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-[24px] border border-white/8 bg-black/30 p-5">
                  <p className="font-['Sora'] text-lg font-semibold text-white">No questions asked yet.</p>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">Ask a question after selecting a PDF, and each answer will appear here for the current session. Refreshing the page still clears this history in v1.</p>
                </div>
              )}
            </Panel>
          </section>
        </main>
      </div>
    </div>
  );
}
