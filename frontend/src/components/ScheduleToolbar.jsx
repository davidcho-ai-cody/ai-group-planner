import {
    Button
} from "@/components/ui/button";

function ScheduleToolbar({

    selectedSchedule,

    onAdd,

    onEdit,

    onDelete,

    onAi

}) {

    return (

        <div
            className="
                flex
                items-center
                justify-between
                mb-6
            "
        >

            <div>

                {

                    selectedSchedule ? (

                        <span
                            className="
                                text-sm
                                text-blue-600
                                font-medium
                            "
                        >

                            ✅ 선택 :
                            {" "}
                            {selectedSchedule.title}

                        </span>

                    ) : (

                        <span
                            className="
                                text-sm
                                text-muted-foreground
                            "
                        >

                            일정을 선택하세요.

                        </span>

                    )

                }

            </div>

            <div
                className="
                    flex
                    gap-2
                "
            >

                <Button
                    onClick={onAdd}
                >

                    ＋ 추가

                </Button>

                <Button
                    variant="secondary"
                    disabled={!selectedSchedule}
                    onClick={onEdit}
                >

                    ✏ 수정

                </Button>

                <Button
                    variant="destructive"
                    disabled={!selectedSchedule}
                    onClick={onDelete}
                >

                    🗑 삭제

                </Button>

                <Button
                    variant="outline"
                    disabled={!selectedSchedule}
                    onClick={onAi}
                >

                    🤖 AI

                </Button>

            </div>

        </div>

    );

}

export default ScheduleToolbar;