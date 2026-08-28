import { API_BASE_URL } from "./apiConfig";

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

export async function getExpenses(tripId) {
    const response = await fetch(
        `${API_BASE_URL}/trips/${tripId}/expenses`
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to fetch expenses."
        ));
    }

    return response.json();
}

export async function createExpense(tripId, expense) {
    const response = await fetch(
        `${API_BASE_URL}/trips/${tripId}/expenses`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(expense)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to create expense."
        ));
    }

    return response.json();
}

export async function updateExpense(expenseId, expense) {
    const response = await fetch(
        `${API_BASE_URL}/expenses/${expenseId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(expense)
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to update expense."
        ));
    }

    return response.json();
}

export async function deleteExpense(expenseId) {
    const response = await fetch(
        `${API_BASE_URL}/expenses/${expenseId}`,
        {
            method: "DELETE"
        }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to delete expense."
        ));
    }
}

export async function saveExpenseOrder(tripId, payload) {
    const response = await fetch(
        `${API_BASE_URL}/trips/${tripId}/expenses/reorder`,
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
            "Failed to save expense order."
        ));
    }

    return response.json();
}

export async function duplicateExpense(expenseId) {
    const response = await fetch(
        `${API_BASE_URL}/expenses/${expenseId}/duplicate`,
        { method: "POST" }
    );

    if (!response.ok) {
        throw new Error(await getErrorMessage(
            response,
            "Failed to duplicate expense."
        ));
    }

    return response.json();
}

export async function moveExpenseDay(expenseId, dayNo) {
    const response = await fetch(
        `${API_BASE_URL}/expenses/${expenseId}/move-day`,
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
            "Failed to move expense."
        ));
    }

    return response.json();
}
