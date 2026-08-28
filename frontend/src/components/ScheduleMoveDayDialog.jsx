import MoveDayDialog from "./MoveDayDialog";

function ScheduleMoveDayDialog({
    open,
    trip,
    schedule,
    isMoving,
    error,
    onClose,
    onMove
}) {
    return (
        <MoveDayDialog
            open={open}
            trip={trip}
            itemTitle={schedule?.title}
            itemLabel="일정"
            currentDay={schedule?.day_no}
            isProcessing={isMoving}
            error={error}
            onClose={onClose}
            onMove={onMove}
        />
    );
}

export default ScheduleMoveDayDialog;
