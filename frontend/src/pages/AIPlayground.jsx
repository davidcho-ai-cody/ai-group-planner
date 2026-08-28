import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Clipboard, FlaskConical, RotateCcw } from "lucide-react";

import AIProposalPreview from "@/components/AIProposalPreview";
import { Button } from "@/components/ui/button";
import { createSchedulePlaygroundResult } from "@/services/aiService";
import { getTrips } from "@/services/tripService";
import {
    addPlaygroundHistory,
    loadPlaygroundHistory
} from "@/utils/aiPlaygroundHistory";

const OUTPUT_TABS = [
    ["prompt", "① Prompt"],
    ["raw", "② Raw JSON"],
    ["parsed", "③ Parsed Proposal"]
];

function CodeViewer({ value, label, onCopy, copied }) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">{label}</span>
                <Button type="button" variant="secondary" size="sm" onClick={() => onCopy(value)}>
                    {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                    {copied ? "복사됨" : "복사"}
                </Button>
            </div>
            <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap break-words p-4 text-xs leading-6 text-emerald-200 sm:text-sm">
                {value || "결과가 없습니다."}
            </pre>
        </div>
    );
}

function AIPlayground() {
    const [trips, setTrips] = useState([]);
    const [tripId, setTripId] = useState("");
    const [userRequest, setUserRequest] = useState("");
    const [useMock, setUseMock] = useState(false);
    const [promptVersion, setPromptVersion] = useState("schedule_v2.md");
    const [result, setResult] = useState(null);
    const [activeOutput, setActiveOutput] = useState("prompt");
    const [history, setHistory] = useState(() => loadPlaygroundHistory());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let active = true;

        getTrips()
            .then((items) => {
                if (!active) return;
                setTrips(items);
                if (items.length > 0) setTripId(String(items[0].id));
            })
            .catch((requestError) => {
                if (active) setError(requestError.message);
            });

        return () => {
            active = false;
        };
    }, []);

    async function handleGenerate(event) {
        event.preventDefault();
        const request = userRequest.trim();

        if (!tripId || !request || loading) return;

        setLoading(true);
        setError("");
        setCopied(false);

        try {
            const nextResult = await createSchedulePlaygroundResult({
                tripId,
                userRequest: request,
                useMock,
                promptVersion
            });
            setResult(nextResult);
            setActiveOutput("prompt");

            const entry = {
                id: `${Date.now()}-${tripId}`,
                tripId: String(tripId),
                userRequest: request,
                useMock,
                promptVersion: nextResult.prompt_version,
                createdAt: new Date().toISOString()
            };
            setHistory((current) => addPlaygroundHistory(entry, current));
        } catch (requestError) {
            console.error(requestError);
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }

    function selectHistory(entry) {
        setTripId(entry.tripId);
        setUserRequest(entry.userRequest);
        setUseMock(entry.useMock);
        setPromptVersion(entry.promptVersion ?? "schedule_v2.md");
        setError("");
    }

    async function handleCopy(value) {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            setError("클립보드에 복사하지 못했습니다.");
        }
    }

    const rawJson = result?.raw_response ?? "";

    return (
        <main className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1500px]">
                <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-violet-700">
                            <FlaskConical aria-hidden="true" />
                            <span className="text-sm font-semibold">Development Only</span>
                        </div>
                        <h1 className="mt-1 text-3xl font-bold text-slate-950">AI Schedule Playground</h1>
                        <p className="mt-1 text-sm text-slate-600">Prompt를 빠르게 실행하고 Proposal 결과를 비교합니다. 데이터는 변경되지 않습니다.</p>
                    </div>
                    <Link to="/" className="text-sm font-medium text-blue-700 hover:underline">서비스로 돌아가기</Link>
                </header>

                <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
                    <aside className="space-y-5">
                        <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                            <div>
                                <label htmlFor="playground-trip" className="mb-1.5 block text-sm font-semibold">Trip</label>
                                <select id="playground-trip" value={tripId} onChange={(event) => setTripId(event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" disabled={loading}>
                                    {trips.length === 0 && <option value="">Trip이 없습니다.</option>}
                                    {trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.title}</option>)}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="playground-request" className="mb-1.5 block text-sm font-semibold">User Request</label>
                                <textarea id="playground-request" rows={8} maxLength={2000} value={userRequest} onChange={(event) => setUserRequest(event.target.value)} placeholder="예: DAY 2 점심을 오후 1시로 변경해줘." className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200" disabled={loading} />
                            </div>

                            <div>
                                <label htmlFor="playground-prompt-version" className="mb-1.5 block text-sm font-semibold">Prompt Version</label>
                                <select id="playground-prompt-version" value={promptVersion} onChange={(event) => setPromptVersion(event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" disabled={loading}>
                                    <option value="schedule_v1.md">schedule_v1.md</option>
                                    <option value="schedule_v2.md">schedule_v2.md</option>
                                </select>
                                <p className="mt-1 text-xs text-slate-500">같은 Trip과 요청으로 버전을 바꿔 결과를 비교하세요.</p>
                            </div>

                            <label className="flex min-h-11 cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3 text-sm">
                                <span><strong>MockProvider</strong><br /><span className="text-xs text-slate-500">OpenAI 호출 없이 UI와 Parser 확인</span></span>
                                <input type="checkbox" checked={useMock} onChange={(event) => setUseMock(event.target.checked)} disabled={loading} className="size-5" />
                            </label>

                            {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

                            <Button type="submit" className="min-h-11 w-full bg-violet-700 hover:bg-violet-800" disabled={loading || !tripId || !userRequest.trim()}>
                                {loading ? "Proposal 생성 중..." : "Proposal 생성"}
                            </Button>
                        </form>

                        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                            <h2 className="font-bold">최근 실행</h2>
                            {history.length === 0 ? (
                                <p className="mt-3 text-sm text-slate-500">저장된 실행 기록이 없습니다.</p>
                            ) : (
                                <div className="mt-3 space-y-2">
                                    {history.map((entry) => (
                                        <button key={entry.id} type="button" onClick={() => selectHistory(entry)} className="flex min-h-11 w-full items-start gap-2 rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50">
                                            <RotateCcw aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-slate-500" />
                                            <span className="min-w-0">
                                                <span className="block truncate text-sm font-medium">{entry.userRequest}</span>
                                                <span className="mt-1 block text-xs text-slate-500">{entry.promptVersion} · {entry.useMock ? "Mock" : "Environment Provider"}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>
                    </aside>

                    <section className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Playground 결과">
                                {OUTPUT_TABS.map(([value, label]) => (
                                    <button key={value} type="button" role="tab" aria-selected={activeOutput === value} onClick={() => setActiveOutput(value)} className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${activeOutput === value ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">{result?.prompt_version ?? promptVersion}</span>
                        </div>

                        {!result && !loading && <div className="rounded-xl border border-dashed border-slate-300 px-5 py-16 text-center text-slate-500">왼쪽에서 Trip과 요청을 선택한 뒤 Proposal을 생성하세요.</div>}
                        {loading && <div role="status" className="rounded-xl bg-slate-50 px-5 py-16 text-center text-slate-600">Prompt를 생성하고 Provider 응답을 기다리고 있습니다...</div>}
                        {result && !loading && activeOutput === "prompt" && <CodeViewer value={result.generated_prompt} label={result.prompt_version} onCopy={handleCopy} copied={copied} />}
                        {result && !loading && activeOutput === "raw" && <CodeViewer value={rawJson} label="Raw LLM Response" onCopy={handleCopy} copied={copied} />}
                        {result && !loading && activeOutput === "parsed" && <AIProposalPreview proposal={result.parsed_proposal} />}
                    </section>
                </div>
            </div>
        </main>
    );
}

export default AIPlayground;
