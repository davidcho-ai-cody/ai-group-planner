import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { calculateTripDays, getTripDate } from "@/utils/dateUtils";

function MoveDayDialog({
    open,
    trip,
    itemTitle,
    itemLabel,
    currentDay,
    isProcessing,
    error,
    onClose,
    onMove
}) {
    const isProcessingRef = useRef(isProcessing);
    const onCloseRef = useRef(onClose);

    isProcessingRef.current = isProcessing;
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return undefined;

        function handleKeyDown(event) {
            if (event.key === "Escape" && !isProcessingRef.current) {
                onCloseRef.current();
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open]);

    if (!open || !trip || !itemTitle) return null;

    const totalDays = calculateTripDays(trip.start_date, trip.end_date);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isProcessing) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="move-day-title"
                className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6"
            >
                <div className="mb-5">
                    <h2 id="move-day-title" className="text-xl font-bold">
                        다른 날짜로 이동
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        “{itemTitle}” {itemLabel}을 이동할 DAY를 선택하세요.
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
                        const isCurrentDay = day === currentDay;

                        return (
                            <Button
                                key={day}
                                type="button"
                                variant={isCurrentDay ? "secondary" : "outline"}
                                disabled={isProcessing || isCurrentDay}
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
                    <Button type="button" variant="secondary" disabled={isProcessing} onClick={onClose}>
                        취소
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default MoveDayDialog;
