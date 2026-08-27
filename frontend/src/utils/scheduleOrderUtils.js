import {
    renumberSortOrder,
    reorderItems
} from "./orderUtils";

export function groupSchedulesByDay(schedules) {
    return schedules.reduce((grouped, schedule) => {
        const day = schedule.day_no;

        if (!grouped[day]) {
            grouped[day] = [];
        }

        grouped[day].push(schedule);

        return grouped;
    }, {});
}

export function sortSchedulesByTimelineOrder(schedules) {
    return [...schedules].sort((a, b) => {
        const sortOrderDifference = a.sort_order - b.sort_order;

        if (sortOrderDifference !== 0) {
            return sortOrderDifference;
        }

        if (a.start_time && b.start_time) {
            return new Date(a.start_time) - new Date(b.start_time);
        }

        if (!a.start_time && b.start_time) {
            return 1;
        }

        if (a.start_time && !b.start_time) {
            return -1;
        }

        return a.id - b.id;
    });
}

export function getSchedulesForDay(groupedSchedules, day) {
    return sortSchedulesByTimelineOrder(groupedSchedules[day] || []);
}

export function reorderSchedules(schedules, sourceId, targetId) {
    return reorderItems(schedules, sourceId, targetId);
}

export { renumberSortOrder };

export function buildReorderPayload(dayNo, schedules) {
    return {
        day_no: dayNo,
        schedule_ids: schedules.map((schedule) => schedule.id)
    };
}
