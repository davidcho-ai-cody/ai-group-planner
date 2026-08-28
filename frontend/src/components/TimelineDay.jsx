import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import TimelineItem from "./TimelineItem";

function TimelineDay({

    day,

    formattedDate,

    items,

    selectedSchedule,

    onSelectSchedule,

    onAddSchedule,

    onEditSchedule,

    onDeleteSchedule,

    onDuplicateSchedule,

    onMoveSchedule,

    reorderDisabled,

    actionDisabled,

    focusRequest,

    removingScheduleId

}) {

    return (

        <div>

            <div className="flex justify-between items-start mb-6">

                <div>

                    <div className="flex items-center gap-3">

                        <h2 className="text-2xl font-bold">

                            DAY {day}

                        </h2>

                        <Badge variant="secondary">

                            {items.length}개 일정

                        </Badge>

                    </div>

                    <p className="text-sm text-muted-foreground mt-1">

                        📅 {formattedDate}

                    </p>

                </div>

                <button

                    onClick={() => onAddSchedule(day)}

                    className="
                        bg-blue-600
                        hover:bg-blue-700
                        text-white
                        px-4
                        py-2
                        rounded-lg
                    "

                >

                    + 일정 추가

                </button>

            </div>

            {

                items.length === 0 ?

                (

                    <div className="rounded-lg border border-dashed p-6 text-center">
                        <p className="text-muted-foreground">
                            등록된 일정이 없습니다.
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            className="mt-4"
                            onClick={() => onAddSchedule(day)}
                        >
                            + 일정 추가
                        </Button>
                    </div>

                )

                :

                (

                    items.map((schedule, index) => (

                        <TimelineItem

                            key={schedule.id}

                            schedule={schedule}

                            day={day}

                            index={index}

                            reorderDisabled={reorderDisabled}

                            isLast={index === items.length - 1}

                            selected={selectedSchedule?.id === schedule.id}

                            onClick={() => onSelectSchedule(schedule)}

                            onEdit={onEditSchedule}

                            onDelete={onDeleteSchedule}

                            onDuplicate={onDuplicateSchedule}

                            onMoveDay={onMoveSchedule}

                            actionDisabled={actionDisabled}

                            focusRequest={focusRequest}

                            removing={removingScheduleId === schedule.id}

                        />

                    ))

                )

            }

        </div>

    );

}

export default TimelineDay;
