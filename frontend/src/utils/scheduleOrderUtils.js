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
    const reordered = [...schedules];
    const sourceIndex = reordered.findIndex(
        (schedule) => schedule.id === sourceId
    );
    const targetIndex = reordered.findIndex(
        (schedule) => schedule.id === targetId
    );

    if (
        sourceIndex === -1 ||
        targetIndex === -1 ||
        sourceIndex === targetIndex
    ) {
        return reordered;
    }

    const [movedSchedule] = reordered.splice(sourceIndex, 1);

    reordered.splice(targetIndex, 0, movedSchedule);

    return reordered;
}

export function renumberSortOrder(schedules) {
    return schedules.map((schedule, index) => ({
        ...schedule,
        sort_order: index + 1
    }));
}

export function buildReorderPayload(dayNo, schedules) {
    return {
        day_no: dayNo,
        schedule_ids: schedules.map((schedule) => schedule.id)
    };
}
