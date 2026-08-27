import PreparationItem from "./PreparationItem";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortableOperation } from "@dnd-kit/react/sortable";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function PreparationSection({
    type,
    title,
    icon,
    items,
    isLoading = false,
    pendingItemIds = new Set(),
    reorderDisabled = false,
    onAdd,
    onToggle,
    onEdit,
    onDelete,
    onReorder
}) {
    function handleDragEnd(event) {
        if (
            reorderDisabled ||
            event.canceled ||
            !isSortableOperation(event.operation)
        ) {
            return;
        }

        const { source, target } = event.operation;

        if (
            !target ||
            source.id === target.id ||
            source.initialGroup !== target.group ||
            source.initialGroup !== type
        ) {
            return;
        }

        onReorder(type, source.id, target.id);
    }

    return (
        <DragDropProvider onDragEnd={handleDragEnd}>
            <section className="rounded-xl border p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold">
                        {icon} {title}
                    </h2>
                    <Badge variant="secondary">{items.length}개</Badge>
                </div>

                <Button type="button" onClick={() => onAdd(type)}>
                    + 추가
                </Button>
            </div>

            {isLoading ? (
                <div className="rounded-lg bg-gray-50 p-6 text-center text-muted-foreground">
                    불러오는 중...
                </div>
            ) : items.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">
                    등록된 항목이 없습니다.
                </div>
            ) : (
                <div className="space-y-3">
                    {items.map((item, index) => (
                        <PreparationItem
                            key={item.id}
                            item={item}
                            index={index}
                            type={type}
                            isChecking={pendingItemIds.has(item.id)}
                            reorderDisabled={reorderDisabled}
                            onToggle={onToggle}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
            </section>
        </DragDropProvider>
    );
}

export default PreparationSection;
