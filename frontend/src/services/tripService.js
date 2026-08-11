const API_BASE_URL = "http://127.0.0.1:8000";

export async function getTrips() {

    const response = await fetch(`${API_BASE_URL}/trips`);

    if (!response.ok) {
        throw new Error("Failed to fetch trips.");
    }

    return await response.json();
}

export async function getTrip(id) {

    const response = await fetch(
        `http://127.0.0.1:8000/trips/${id}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch trip.");
    }

    return await response.json();
}