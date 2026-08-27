const API_BASE_URL = "http://127.0.0.1:8000";

async function getErrorMessage(response, fallbackMessage) {
    const errorBody = await response.json().catch(() => null);
    const detail = errorBody?.detail;

    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail)) {
        const messages = detail
            .map((error) => error.msg)
            .filter(Boolean);

        if (messages.length > 0) {
            return messages.join(" ");
        }
    }

    return fallbackMessage;
}

export async function getTrips() {

    const response = await fetch(`${API_BASE_URL}/trips`);

    if (!response.ok) {
        throw new Error("Failed to fetch trips.");
    }

    return await response.json();
}

export async function getTrip(id) {

    const response = await fetch(
        `${API_BASE_URL}/trips/${id}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch trip.");
    }

    return await response.json();
}

export async function createTrip(trip) {

    const response = await fetch(
        `${API_BASE_URL}/trips`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(trip)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to create trip."
        ));
    }

    return response.json();
}

export async function updateTrip(id, trip) {

    const response = await fetch(
        `${API_BASE_URL}/trips/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(trip)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to update trip."
        ));
    }

    return response.json();
}

export async function deleteTrip(id) {

    const response = await fetch(
        `${API_BASE_URL}/trips/${id}`,
        {
            method: "DELETE"
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to delete trip."
        ));
    }
}
