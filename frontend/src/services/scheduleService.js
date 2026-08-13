const BASE_URL = "http://127.0.0.1:8000";


export async function getSchedules(tripId) {

    const response = await fetch(
        `${BASE_URL}/schedules/trip/${tripId}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch schedules.");
    }

    return response.json();
}