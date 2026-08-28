import TimelineDay from "./TimelineDay";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortableOperation } from "@dnd-kit/react/sortable";

import {

    calculateTripDays,

    getTripDate

} from "@/utils/dateUtils";

import {

    getSchedulesForDay,

    groupSchedulesByDay

} from "@/utils/scheduleOrderUtils";

function Timeline({
    trip,
    schedules,
    selectedSchedule,
    onSelectSchedule,
    onAddSchedule,
    onEditSchedule,
    onDeleteSchedule,
    onDuplicateSchedule,
    onMoveSchedule,
    onReorderSchedule,
    reorderDisabled,
    actionDisabled,
    focusRequest,
    removingScheduleId
}) {

    const grouped = groupSchedulesByDay(schedules);

    const totalDays = calculateTripDays(

        trip.start_date,

        trip.end_date

    );

    function handleDragEnd(event) {

        if (
            reorderDisabled ||
            event.canceled ||
            !isSortableOperation(event.operation)
        ) {
            return;
        }

        const { source, target } = event.operation;

        if (
            !target ||
            source.id === target.id ||
            source.initialGroup !== target.group
        ) {
            return;
        }

        onReorderSchedule(

            Number(source.initialGroup),

            source.id,

            target.id

        );

    }

    return (

        <DragDropProvider onDragEnd={handleDragEnd}>

            <div className="space-y-12">

            {Array.from({ length: totalDays }, (_, index) => {

                const day = index + 1;

                const formattedDate = getTripDate(

                    trip.start_date,

                    index

                );

                const items = getSchedulesForDay(

                    grouped,

                    day

                );

                return (

                    <TimelineDay

                        key={day}

                        day={day}

                        formattedDate={formattedDate}

                        items={items}

                        selectedSchedule={selectedSchedule}

                        onSelectSchedule={onSelectSchedule}

                        onAddSchedule={onAddSchedule}

                        onEditSchedule={onEditSchedule}

                        onDeleteSchedule={onDeleteSchedule}

                        onDuplicateSchedule={onDuplicateSchedule}

                        onMoveSchedule={onMoveSchedule}

                        reorderDisabled={reorderDisabled}

                        actionDisabled={actionDisabled}

                        focusRequest={focusRequest}

                        removingScheduleId={removingScheduleId}

                    />

                );

            })}

            </div>

        </DragDropProvider>

    );

}

export default Timeline;
