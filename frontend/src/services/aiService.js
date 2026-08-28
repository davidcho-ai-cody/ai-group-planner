import { API_BASE_URL } from "./apiConfig";

async function getErrorMessage(response) {
    const body = await response.json().catch(() => null);
    return typeof body?.detail === "string"
        ? body.detail
        : "AI 일정 제안을 생성하지 못했습니다.";
}

export async function createScheduleProposal(tripId, userRequest) {
    const response = await fetch(`${API_BASE_URL}/ai/schedule/proposal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            trip_id: Number(tripId),
            user_request: userRequest
        })
    });

    if (!response.ok) {
        throw new Error(await getErrorMessage(response));
    }

    return response.json();
}

export async function createSchedulePlaygroundResult({
    tripId,
    userRequest,
    useMock = false,
    promptVersion = "schedule_v2.md"
}) {
    const response = await fetch(`${API_BASE_URL}/ai/playground/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            trip_id: Number(tripId),
            user_request: userRequest,
            use_mock: useMock,
            prompt_version: promptVersion
        })
    });

    if (!response.ok) {
        throw new Error(await getErrorMessage(response));
    }

    return response.json();
}
