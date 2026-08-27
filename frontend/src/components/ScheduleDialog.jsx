import ScheduleForm from "./ScheduleForm";
import { getTripDateInputValue } from "@/utils/dateUtils";

function ScheduleDialog({

    mode = "create",

    day,

    tripStartDate,

    schedule,

    error,

    open,

    onClose,

    onSave

}) {

    if (!open) return null;

    const defaultDate = mode === "create"
        ? getTripDateInputValue(tripStartDate, day)
        : "";

    return (

        <div
            className="
                fixed
                inset-0
                bg-black/40
                flex
                justify-center
                items-center
                z-50
            "
        >

            <div
                className="
                    bg-white
                    rounded-xl
                    shadow-xl
                    w-[600px]
                    max-w-[95%]
                    p-6
                "
            >

                <div
                    className="
                        flex
                        justify-between
                        items-center
                        mb-5
                    "
                >

                    <h2 className="text-xl font-bold">

                        {schedule ? "✏ 일정 수정" : "✈ 일정 추가"}

                    </h2>

                    <button
                        onClick={onClose}
                        className="text-xl"
                    >

                        ✕

                    </button>

                </div>

                <ScheduleForm

                    schedule={schedule}

                    defaultDate={defaultDate}

                    serverError={error}
                    
                    onSave={onSave}

                    onCancel={onClose}

                />

            </div>

        </div>

    );

}

export default ScheduleDialog;
