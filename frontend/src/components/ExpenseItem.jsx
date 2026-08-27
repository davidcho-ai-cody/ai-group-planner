import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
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
    onEdit,
    onDelete
}) {
    const [menuOpen, setMenuOpen] = useState(false);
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

    return (
        <div
            ref={ref}
            className={`relative flex items-start gap-3 rounded-xl border bg-white p-4 transition-all ${
                isDragSource ? "z-10 opacity-70 shadow-lg" : ""
            }`}
        >
            <button
                ref={handleRef}
                type="button"
                disabled={reorderDisabled}
                aria-label={`${expense.title} 순서 변경`}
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

            <div className="relative shrink-0">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${expense.title} 메뉴`}
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    <MoreHorizontal />
                </Button>

                {menuOpen && (
                    <div className="absolute right-0 top-10 z-20 w-44 rounded-lg border bg-white p-1 text-sm shadow-lg">
                        <button
                            type="button"
                            className="block w-full rounded-md px-3 py-2 text-left hover:bg-gray-100"
                            onClick={() => {
                                setMenuOpen(false);
                                onEdit(expense);
                            }}
                        >
                            수정
                        </button>
                        <button
                            type="button"
                            className="block w-full rounded-md px-3 py-2 text-left text-red-600 hover:bg-red-50"
                            onClick={() => {
                                setMenuOpen(false);
                                onDelete(expense);
                            }}
                        >
                            삭제
                        </button>
                        <button
                            type="button"
                            disabled
                            className="block w-full rounded-md px-3 py-2 text-left text-gray-400"
                        >
                            복제
                        </button>
                        <button
                            type="button"
                            disabled
                            className="block w-full rounded-md px-3 py-2 text-left text-gray-400"
                        >
                            다른 날짜로 이동
                        </button>
                        <button
                            type="button"
                            disabled
                            className="block w-full rounded-md px-3 py-2 text-left text-gray-400"
                        >
                            AI 분석
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ExpenseItem;
