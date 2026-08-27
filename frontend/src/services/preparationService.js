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

export async function getItems(tripId) {
    const response = await fetch(
        `${API_BASE_URL}/trips/${tripId}/preparation-items`
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to fetch preparation items."
        ));
    }

    return response.json();
}

export async function createItem(tripId, item) {
    const response = await fetch(
        `${API_BASE_URL}/trips/${tripId}/preparation-items`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(item)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to create preparation item."
        ));
    }

    return response.json();
}

export async function updateItem(itemId, item) {
    const response = await fetch(
        `${API_BASE_URL}/preparation-items/${itemId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(item)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to update preparation item."
        ));
    }

    return response.json();
}

export async function updateChecked(itemId, checked) {
    const response = await fetch(
        `${API_BASE_URL}/preparation-items/${itemId}/checked`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ checked })
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to update preparation status."
        ));
    }

    return response.json();
}

export async function deleteItem(itemId) {
    const response = await fetch(
        `${API_BASE_URL}/preparation-items/${itemId}`,
        {
            method: "DELETE"
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to delete preparation item."
        ));
    }
}

export async function saveItemOrder(tripId, payload) {
    const response = await fetch(
        `${API_BASE_URL}/trips/${tripId}/preparation-items/reorder`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to save preparation order."
        ));
    }

    return response.json();
}
