const BASE_URL = "http://127.0.0.1:8000";

/**
 * 여행별 일정 조회
 */
export async function getSchedules(tripId) {

    const response = await fetch(
        `${BASE_URL}/schedules/trip/${tripId}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch schedules.");
    }

    return response.json();

}

/**
 * 일정 생성
 */
export async function createSchedule(schedule) {

    const response = await fetch(
        `${BASE_URL}/schedules`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(schedule)
        }
    );

    if (!response.ok) {

        throw new Error("Failed to create schedule.");

    }

    return response.json();

}