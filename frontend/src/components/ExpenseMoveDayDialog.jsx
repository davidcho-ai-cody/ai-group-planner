import MoveDayDialog from "./MoveDayDialog";
import { calculateTripDay } from "@/utils/expenseUtils";

function ExpenseMoveDayDialog({
    open,
    trip,
    expense,
    isMoving,
    error,
    onClose,
    onMove
}) {
    return (
        <MoveDayDialog
            open={open}
            trip={trip}
            itemTitle={expense?.title}
            itemLabel="지출"
            currentDay={calculateTripDay(trip, expense?.expense_date)}
            isProcessing={isMoving}
            error={error}
            onClose={onClose}
            onMove={onMove}
        />
    );
}

export default ExpenseMoveDayDialog;
