import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSortable } from "@dnd-kit/react/sortable";

const TYPE_LABELS = { TODO: "해야 할 일", PACKING: "준비물" };

function PreparationItem({
    item,
    index,
    type,
    isChecking = false,
    reorderDisabled = false,
    onToggle,
    onEdit,
    onDelete
}) {
    const sortableType = `preparation-${type}`;
    const {
        ref,
        handleRef,
        isDragSource
    } = useSortable({
        id: item.id,
        index,
        group: type,
        type: sortableType,
        accept: sortableType,
        disabled: reorderDisabled
    });

    return (
        <div
            ref={ref}
            className={`flex items-start gap-3 rounded-xl border p-4 transition-all ${
                item.checked ? "bg-gray-50 opacity-70" : "bg-white"
            } ${isDragSource ? "z-10 opacity-70 shadow-lg" : ""}`}
        >
            <button
                ref={handleRef}
                type="button"
                disabled={reorderDisabled}
                aria-label={`${item.title} 순서 변경`}
                className="flex h-11 w-11 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
            >
                ⋮⋮
            </button>

            <label className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
                <input
                    type="checkbox"
                    checked={item.checked}
                    disabled={isChecking}
                    aria-label={`${item.title} 완료 상태`}
                    onChange={() => onToggle(item, !item.checked)}
                    className="h-5 w-5 rounded"
                />
            </label>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`font-semibold ${item.checked ? "text-muted-foreground line-through" : ""}`}>
                        {item.title}
                    </h3>
                    <Badge variant="secondary">{TYPE_LABELS[item.type] || item.type}</Badge>
                </div>
                {item.description && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{item.description}</p>
                )}
            </div>

            <div className="flex shrink-0 gap-2">
                <Button type="button" variant="outline" size="sm" disabled={isChecking} onClick={() => onEdit(item)}>
                    수정
                </Button>
                <Button type="button" variant="destructive" size="sm" disabled={isChecking} onClick={() => onDelete(item)}>
                    삭제
                </Button>
            </div>
        </div>
    );
}

export default PreparationItem;
