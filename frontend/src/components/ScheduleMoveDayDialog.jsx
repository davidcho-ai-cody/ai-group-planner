import { useEffect, useRef } from "react";

import { calculateTripDays, getTripDate } from "@/utils/dateUtils";
import { Button } from "@/components/ui/button";

function ScheduleMoveDayDialog({
    open,
    trip,
    schedule,
    isMoving,
    error,
    onClose,
    onMove
}) {
    const isMovingRef = useRef(isMoving);
    const onCloseRef = useRef(onClose);

    isMovingRef.current = isMoving;
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return undefined;

        function handleKeyDown(event) {
            if (event.key === "Escape" && !isMovingRef.current) {
                onCloseRef.current();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open]);

    if (!open || !trip || !schedule) return null;

    const totalDays = calculateTripDays(trip.start_date, trip.end_date);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isMoving) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="move-schedule-title"
                className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6"
            >
                <div className="mb-5">
                    <h2 id="move-schedule-title" className="text-xl font-bold">
                        다른 날짜로 이동
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        “{schedule.title}” 일정을 이동할 DAY를 선택하세요.
                    </p>
                </div>

                {error && (
                    <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {Array.from({ length: totalDays }, (_, index) => {
                        const day = index + 1;
                        const isCurrentDay = day === schedule.day_no;

                        return (
                            <Button
                                key={day}
                                type="button"
                                variant={isCurrentDay ? "secondary" : "outline"}
                                disabled={isMoving || isCurrentDay}
                                onClick={() => onMove(day)}
                                className="h-auto min-h-16 flex-col gap-1 py-3"
                            >
                                <span className="font-bold">DAY {day}</span>
                                <span className="text-xs font-normal">
                                    {getTripDate(trip.start_date, index)}
                                </span>
                            </Button>
                        );
                    })}
                </div>

                <div className="mt-6 flex justify-end">
                    <Button
                        type="button"
                        variant="secondary"
                        disabled={isMoving}
                        onClick={onClose}
                    >
                        취소
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default ScheduleMoveDayDialog;
