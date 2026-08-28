import { API_BASE_URL } from "./apiConfig";

async function getErrorMessage(response, fallbackMessage) {
    const body = await response.json().catch(() => null);

    return typeof body?.detail === "string"
        ? body.detail
        : fallbackMessage;
}

export async function getSchedules(tripId) {

    const response = await fetch(
        `${API_BASE_URL}/schedules/trip/${tripId}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch schedules.");
    }

    return response.json();
}

export async function createSchedule(schedule) {

    const response = await fetch(

        `${API_BASE_URL}/schedules`,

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

export async function deleteSchedule(
    scheduleId
) {

    const response = await fetch(

        `${API_BASE_URL}/schedules/${scheduleId}`,

        {

            method: "DELETE"

        }

    );

    if (!response.ok) {

        throw new Error(
            "Delete failed."
        );

    }

}

export async function updateSchedule(

    scheduleId,

    form

) {

    const response = await fetch(

        `${API_BASE_URL}/schedules/${scheduleId}`,

        {

            method: "PUT",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(form)

        }

    );

    if (!response.ok) {

        throw new Error(

            "Update failed."

        );

    }

    return response.json();

}

export async function saveScheduleOrder(
    tripId,
    payload
) {
    const response = await fetch(
        `${API_BASE_URL}/schedules/trip/${tripId}/reorder`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        }
    );

    if (!response.ok) {
        throw new Error("Failed to save schedule order.");
    }

    return response.json();
}

export async function duplicateSchedule(scheduleId) {
    const response = await fetch(
        `${API_BASE_URL}/schedules/${scheduleId}/duplicate`,
        { method: "POST" }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to duplicate schedule."
        ));
    }

    return response.json();
}

export async function moveScheduleDay(scheduleId, dayNo) {
    const response = await fetch(
        `${API_BASE_URL}/schedules/${scheduleId}/move-day`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ day_no: dayNo })
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to move schedule."
        ));
    }

    return response.json();
}
