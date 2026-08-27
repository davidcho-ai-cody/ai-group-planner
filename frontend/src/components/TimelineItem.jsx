import { Badge } from "@/components/ui/badge";
import { useSortable } from "@dnd-kit/react/sortable";

const categoryInfo = {
    TRANSPORT: {
        icon: "🚗",
        text: "이동"
    },
    FLIGHT: {
        icon: "✈️",
        text: "항공"
    },
    HOTEL: {
        icon: "🏨",
        text: "숙소"
    },
    FOOD: {
        icon: "🍜",
        text: "식사"
    },
    SHOPPING: {
        icon: "🛍️",
        text: "쇼핑"
    },
    TOUR: {
        icon: "📸",
        text: "관광"
    }
};

function TimelineItem({

    schedule,

    day,

    index,

    reorderDisabled,

    isLast,

    selected,

    onClick

}) {

    const sortableType = `schedule-day-${day}`;

    const {
        ref,
        handleRef,
        isDragSource
    } = useSortable({
        id: schedule.id,
        index,
        group: day,
        type: sortableType,
        accept: sortableType,
        disabled: reorderDisabled
    });

    const info =
        categoryInfo[schedule.category] || {
            icon: "📍",
            text: schedule.category
        };

    return (

        <div
            ref={ref}
            onClick={onClick}
            className={`
                relative
                flex
                gap-6
                cursor-pointer
                rounded-xl
                transition-all
                ${isDragSource
                    ? "z-10 opacity-70 shadow-lg"
                    : ""}
                ${selected
                    ? "ring-2 ring-blue-500 bg-blue-50"
                    : "hover:bg-slate-50"}
            `}
        >

            <button
                ref={handleRef}
                type="button"
                disabled={reorderDisabled}
                aria-label={`${schedule.title} 일정 순서 변경`}
                onClick={(event) => event.stopPropagation()}
                className="
                    self-start
                    mt-1
                    flex
                    h-11
                    w-11
                    shrink-0
                    touch-none
                    cursor-grab
                    items-center
                    justify-center
                    rounded-lg
                    text-xl
                    text-gray-400
                    hover:bg-gray-100
                    hover:text-gray-700
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-blue-500
                    active:cursor-grabbing
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                "
            >

                ⠿

            </button>

            {/* 시간 */}

            <div className="w-20 shrink-0 text-right">

                <div className="font-semibold text-gray-600">

                    {schedule.start_time &&
                        new Date(schedule.start_time)
                            .toLocaleTimeString(
                                "ko-KR",
                                {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                }
                            )
                    }

                </div>

            </div>

            {/* Timeline */}

            <div className="flex flex-col items-center">

                <div
                    className="
                        w-4
                        h-4
                        rounded-full
                        bg-blue-500
                        border-4
                        border-white
                        shadow
                    "
                />

                {!isLast && (

                    <div
                        className="
                            w-0.5
                            flex-1
                            bg-gray-300
                        "
                        style={{
                            minHeight: "80px"
                        }}
                    />

                )}

            </div>

            {/* 내용 */}

            <div className="flex-1 pb-8">

                <div
                    className="
                        flex
                        justify-between
                        items-start
                        flex-wrap
                        gap-2
                    "
                >

                    <div className="flex items-center gap-2">

                        <h3 className="text-lg font-bold">

                            {info.icon} {schedule.title}

                        </h3>

                        <Badge variant="outline">

                            {info.text}

                        </Badge>

                        {schedule.is_completed && (

                            <Badge>

                                ✅ 완료

                            </Badge>

                        )}

                    </div>

                    {/* 다음 Sprint에서 메뉴 */}

                    <button
                        className="
                            text-gray-400
                            hover:text-black
                            text-xl
                        "
                    >

                        ⋮

                    </button>

                </div>

                <div
                    className="
                        flex
                        flex-col
                        md:flex-row
                        md:gap-6
                        gap-2
                        mt-2
                        text-gray-600
                    "
                >

                    {schedule.location && (

                        <span>

                            📍 {schedule.location}

                        </span>

                    )}

                    {schedule.content && (

                        <span>

                            📝 {schedule.content}

                        </span>

                    )}

                </div>

                {schedule.memo && (

                    <div
                        className="
                            mt-2
                            text-sm
                            text-blue-600
                        "
                    >

                        💬 {schedule.memo}

                    </div>

                )}

            </div>

        </div>

    );

}

export default TimelineItem;
