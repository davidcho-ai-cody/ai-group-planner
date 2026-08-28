import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { createScheduleProposal } from "@/services/aiService";
import AIProposalPreview from "./AIProposalPreview";

function AIProposalDialog({ open, tripId, onClose }) {
    const titleId = useId();
    const textareaRef = useRef(null);
    const loadingRef = useRef(false);
    const onCloseRef = useRef(onClose);
    const [userRequest, setUserRequest] = useState("");
    const [proposal, setProposal] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    loadingRef.current = loading;
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return undefined;

        setUserRequest("");
        setProposal(null);
        setError("");
        setNotice("");
        const focusTimer = window.setTimeout(() => textareaRef.current?.focus(), 0);

        function handleKeyDown(event) {
            if (event.key === "Escape" && !loadingRef.current) {
                onCloseRef.current();
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => {
            window.clearTimeout(focusTimer);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    if (!open) return null;

    async function handleSubmit(event) {
        event.preventDefault();
        const request = userRequest.trim();

        if (!request) {
            setError("원하는 일정 내용을 입력해 주세요.");
            return;
        }
        if (loading) return;

        setLoading(true);
        setError("");
        setNotice("");
        setProposal(null);

        try {
            setProposal(await createScheduleProposal(tripId, request));
        } catch (requestError) {
            console.error(requestError);
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !loading) onClose();
            }}
        >
            <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="max-h-[92vh] w-[720px] max-w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2 id={titleId} className="text-xl font-bold text-gray-950">✨ AI 일정 추천</h2>
                        <p className="mt-1 text-sm text-gray-500">AI가 변경안을 제안합니다. 확인 전에는 일정이 바뀌지 않습니다.</p>
                    </div>
                    <button type="button" aria-label="AI 일정 추천 창 닫기" disabled={loading} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-2xl text-gray-500 hover:bg-gray-100 disabled:opacity-40" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <label htmlFor="ai-schedule-request" className="block text-sm font-semibold text-gray-800">어떤 일정을 추천하거나 변경할까요?</label>
                    <textarea
                        ref={textareaRef}
                        id="ai-schedule-request"
                        rows={4}
                        maxLength={2000}
                        value={userRequest}
                        disabled={loading}
                        placeholder="예: 둘째 날 점심을 오후 1시로 변경하고, 포켓몬센터 일정을 12시로 바꿔줘."
                        className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 disabled:bg-gray-100"
                        onChange={(event) => setUserRequest(event.target.value)}
                    />
                    <div className="flex justify-end">
                        <Button type="submit" className="min-h-11 bg-violet-700 px-4 hover:bg-violet-800" disabled={loading || !userRequest.trim()}>
                            {loading ? "제안 생성 중..." : "제안 만들기"}
                        </Button>
                    </div>
                </form>

                {error && <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
                <div className="my-6 border-t" />
                {loading ? (
                    <div role="status" className="rounded-xl bg-gray-50 px-5 py-10 text-center text-sm text-gray-600">AI가 여행 일정과 요청을 분석하고 있습니다...</div>
                ) : (
                    <AIProposalPreview proposal={proposal} />
                )}

                {notice && <div role="status" className="mt-5 rounded-xl bg-blue-50 p-4 text-sm font-medium text-blue-800">{notice}</div>}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button type="button" variant="secondary" className="min-h-11" disabled={loading} onClick={onClose}>취소</Button>
                    <Button
                        type="button"
                        className="min-h-11"
                        disabled={loading || !proposal}
                        onClick={() => setNotice("다음 Step에서 적용 기능이 연결됩니다.")}
                    >
                        적용
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default AIProposalDialog;
