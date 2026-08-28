import { DragDropProvider } from "@dnd-kit/react";
import { isSortableOperation } from "@dnd-kit/react/sortable";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ExpenseItem from "./ExpenseItem";

function ExpenseSection({
    day,
    date,
    items,
    reorderDisabled = false,
    actionDisabled = false,
    selectedExpense,
    focusRequest,
    removingExpenseId,
    onAdd,
    onEdit,
    onDelete,
    onDuplicate,
    onMoveDay,
    onSelect,
    onReorder
}) {
    const group = String(day);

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
            source.initialGroup !== group
        ) {
            return;
        }

        onReorder(day, source.id, target.id);
    }

    return (
        <DragDropProvider onDragEnd={handleDragEnd}>
            <section className="rounded-xl border p-5">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold">
                                DAY {day}
                            </h2>
                            <Badge variant="secondary">
                                {items.length}건
                            </Badge>
                        </div>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {date}
                        </p>
                    </div>

                    <Button type="button" onClick={() => onAdd(date)}>
                        + 지출 추가
                    </Button>
                </div>

                {items.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center">
                        <p className="text-muted-foreground">
                            등록된 지출이 없습니다.
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            className="mt-4"
                            onClick={() => onAdd(date)}
                        >
                            + 지출 추가
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {items.map((expense, index) => (
                            <ExpenseItem
                                key={expense.id}
                                expense={expense}
                                index={index}
                                group={group}
                                reorderDisabled={reorderDisabled}
                                actionDisabled={actionDisabled}
                                selected={selectedExpense?.id === expense.id}
                                focusRequest={focusRequest}
                                removing={removingExpenseId === expense.id}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onDuplicate={onDuplicate}
                                onMoveDay={onMoveDay}
                                onSelect={onSelect}
                            />
                        ))}
                    </div>
                )}
            </section>
        </DragDropProvider>
    );
}

export default ExpenseSection;
