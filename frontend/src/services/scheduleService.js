import { API_BASE_URL } from "./apiConfig";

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
