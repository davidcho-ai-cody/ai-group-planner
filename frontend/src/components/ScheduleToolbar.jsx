import { Button } from "@/components/ui/button";
import AIProposalButton from "./AIProposalButton";

function ScheduleToolbar({
    selectedSchedule,
    onAdd,
    onEdit,
    onDelete,
    onAi
}) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                {selectedSchedule ? (
                    <span className="text-sm font-medium text-blue-600">
                        선택: {selectedSchedule.title}
                    </span>
                ) : (
                    <span className="text-sm text-muted-foreground">
                        일정을 선택해 주세요.
                    </span>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                <AIProposalButton onClick={onAi} />
                <Button type="button" className="min-h-11" onClick={onAdd}>
                    + 추가
                </Button>
                <Button type="button" variant="secondary" className="min-h-11" disabled={!selectedSchedule} onClick={onEdit}>
                    수정
                </Button>
                <Button type="button" variant="destructive" className="min-h-11" disabled={!selectedSchedule} onClick={onDelete}>
                    삭제
                </Button>
            </div>
        </div>
    );
}

export default ScheduleToolbar;
