import { Badge } from "@/components/ui/badge";
import TimelineItem from "./TimelineItem";

function Timeline({
    schedules,
    onAddSchedule
}) {

    if (!schedules || schedules.length === 0) {
        return (
            <div>

                <div className="flex justify-between items-center mb-6">

                    <div className="flex items-center gap-3">

                        <h2 className="text-2xl font-bold">

                            DAY 1

                        </h2>

                        <Badge variant="secondary">

                            0개 일정

                        </Badge>

                    </div>

                    <button

                        onClick={onAddSchedule}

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

                <p className="text-muted-foreground">

                    등록된 일정이 없습니다.

                </p>

            </div>

        );
    }

    const grouped = schedules.reduce((acc, schedule) => {

        if (!acc[schedule.day_no]) {

            acc[schedule.day_no] = [];

        }

        acc[schedule.day_no].push(schedule);

        return acc;

    }, {});

    return (

        <div className="space-y-12">

            {Object.entries(grouped).map(([day, items]) => (

                <div key={day}>

                    <div className="flex justify-between items-center mb-6">

                        <div className="flex items-center gap-3">

                            <h2 className="text-2xl font-bold">

                                DAY {day}

                            </h2>

                            <Badge variant="secondary">

                                {items.length}개 일정

                            </Badge>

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

                    <div>

                        {items
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((schedule, index) => (

                                <TimelineItem

                                    key={schedule.id}

                                    schedule={schedule}

                                    isLast={index === items.length - 1}

                                />

                            ))}

                    </div>

                </div>

            ))}

        </div>

    );

}

export default Timeline;