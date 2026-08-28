const HISTORY_KEY = "ai-group-planner.schedule-playground-history.v1";
const HISTORY_LIMIT = 10;

export function loadPlaygroundHistory() {
    try {
        const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
        return Array.isArray(saved) ? saved.slice(0, HISTORY_LIMIT) : [];
    } catch {
        return [];
    }
}

export function addPlaygroundHistory(entry, history) {
    const nextHistory = [entry, ...history]
        .filter((item, index, items) => (
            items.findIndex((candidate) => candidate.id === item.id) === index
        ))
        .slice(0, HISTORY_LIMIT);

    localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
    return nextHistory;
}
