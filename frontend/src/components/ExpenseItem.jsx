import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSortable } from "@dnd-kit/react/sortable";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    formatExpenseDate,
    formatMoney,
    getExpenseCategory
} from "@/utils/expenseUtils";

function ExpenseItem({
    expense,
    index,
    group,
    reorderDisabled = false,
    actionDisabled = false,
    selected = false,
    focusRequest,
    removing = false,
    onEdit,
    onDelete,
    onDuplicate,
    onMoveDay,
    onSelect
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const itemRef = useRef(null);
    const category = getExpenseCategory(expense.category);
    const sortableType = `expense-${group}`;
    const {
        ref,
        handleRef,
        isDragSource
    } = useSortable({
        id: expense.id,
        index,
        group,
        type: sortableType,
        accept: sortableType,
        disabled: reorderDisabled
    });

    useEffect(() => {
        if (!menuOpen) return undefined;

        function handlePointerDown(event) {
            if (!menuRef.current?.contains(event.target)) {
                setMenuOpen(false);
            }
        }

        function handleKeyDown(event) {
            if (event.key === "Escape") setMenuOpen(false);
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [menuOpen]);

    useEffect(() => {
        if (focusRequest?.expenseId !== expense.id) return;

        itemRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, [expense.id, focusRequest]);

    function setItemRef(node) {
        itemRef.current = node;

        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
    }

    function runMenuAction(action) {
        setMenuOpen(false);
        action(expense);
    }

    return (
        <div
            ref={setItemRef}
            onClick={() => onSelect(expense)}
            className={`relative flex items-start gap-3 rounded-xl border bg-white p-4 transition-all duration-200 animate-in fade-in slide-in-from-bottom-1 motion-reduce:animate-none ${
                isDragSource ? "z-10 opacity-70 shadow-lg" : ""
            } ${selected ? "ring-2 ring-blue-500 bg-blue-50" : ""} ${
                removing ? "-translate-y-1 opacity-0" : ""
            }`}
        >
            <button
                ref={handleRef}
                type="button"
                disabled={reorderDisabled}
                aria-label={`${expense.title} 순서 변경`}
                onClick={(event) => event.stopPropagation()}
                className="flex h-11 w-11 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
            >
                ⋮⋮
            </button>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xl">
                {category.icon}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h3 className="truncate font-semibold">
                            {expense.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {expense.payer} · {formatExpenseDate(expense.expense_date)} · {category.label}
                        </p>
                    </div>

                    <p className="shrink-0 text-lg font-bold">
                        {formatMoney(expense.amount)}
                    </p>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="secondary">
                        {category.label}
                    </Badge>
                    {expense.memo && (
                        <Badge variant="outline">
                            메모 있음
                        </Badge>
                    )}
                </div>
            </div>

            <div
                ref={menuRef}
                className="relative shrink-0"
                onClick={(event) => event.stopPropagation()}
            >
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11"
                    disabled={actionDisabled}
                    aria-label={`${expense.title} 메뉴`}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    <MoreHorizontal />
                </Button>

                {menuOpen && (
                    <div className="absolute right-0 top-10 z-20 w-44 rounded-lg border bg-white p-1 text-sm shadow-lg">
                        <button
                            type="button"
                            className="block min-h-11 w-full rounded-md px-3 py-2 text-left hover:bg-gray-100"
                            onClick={() => runMenuAction(onEdit)}
                        >
                            수정
                        </button>
                                <button
                                    type="button"
                                    className="block min-h-11 w-full rounded-md px-3 py-2 text-left hover:bg-gray-100"
                                    onClick={() => runMenuAction(onDuplicate)}
                                >
                                    복제
                                </button>
                                <button
                                    type="button"
                                    className="block min-h-11 w-full rounded-md px-3 py-2 text-left hover:bg-gray-100"
                                    onClick={() => runMenuAction(onMoveDay)}
                                >
                                    다른 날짜로 이동
                                </button>

                                <div className="my-1 border-t" />

                                <button
                                    type="button"
                                    className="block min-h-11 w-full rounded-md px-3 py-2 text-left text-red-600 hover:bg-red-50"
                                    onClick={() => runMenuAction(onDelete)}
                                >
                                    삭제
                                </button>

                                <div className="my-1 border-t" />

                                <button
                                    type="button"
                                    disabled
                                    className="block min-h-11 w-full rounded-md px-3 py-2 text-left text-gray-400"
                                >
                                    AI 소비 분석
                                </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ExpenseItem;
