import ScheduleForm from "./ScheduleForm";

function ScheduleDialog({
    mode = "create",

    day,

    schedule = null,

    open,

    onClose,

    onSave,

    onDelete
}) {

    if (!open) return null;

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

                        {

                            mode === "create"

                                ? `✈ DAY ${day} 일정 추가`

                                : "📝 일정 수정"

                        }

                    </h2>

                    <button
                        onClick={onClose}
                        className="text-xl"
                    >

                        ✕

                    </button>

                </div>

                <ScheduleForm

                    onSave={onSave}

                    onCancel={onClose}

                />

            </div>

        </div>

    );

}

export default ScheduleDialog;