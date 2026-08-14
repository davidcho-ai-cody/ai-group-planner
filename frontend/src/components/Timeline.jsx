import TimelineDay from "./TimelineDay";

import {

    calculateTripDays,

    getTripDate

} from "@/utils/dateUtils";

function Timeline({
    trip,
    schedules,
    selectedSchedule,
    onSelectSchedule,
    onAddSchedule
}) {

    const grouped = schedules.reduce((acc, schedule) => {

        if (!acc[schedule.day_no]) {

            acc[schedule.day_no] = [];

        }

        acc[schedule.day_no].push(schedule);

        return acc;

    }, {});

    const startDate = new Date(trip.start_date);

    const totalDays = calculateTripDays(

        trip.start_date,

        trip.end_date

    );

    return (

        <div className="space-y-12">

            {Array.from({ length: totalDays }, (_, index) => {

                const day = index + 1;

                const formattedDate = getTripDate(

                    trip.start_date,

                    index

                );

                const items = [...(grouped[day] || [])]

                    .sort((a, b) => {

                        if (a.start_time && b.start_time) {

                            return (

                                new Date(a.start_time) -

                                new Date(b.start_time)

                            );

                        }

                        if (!a.start_time && b.start_time) {

                            return 1;

                        }

                        if (a.start_time && !b.start_time) {

                            return -1;

                        }

                        return a.sort_order - b.sort_order;

                    });

                return (

                    <TimelineDay

                        key={day}

                        day={day}

                        formattedDate={formattedDate}

                        items={items}

                        selectedSchedule={selectedSchedule}

                        onSelectSchedule={onSelectSchedule}

                        onAddSchedule={onAddSchedule}

                    />

                );

            })}

        </div>

    );

}

export default Timeline;