import { useCallback, useEffect, useState } from "react";

import ConfirmDialog from "./ConfirmDialog";
import ExpenseDialog from "./ExpenseDialog";
import ExpenseSection from "./ExpenseSection";
import ExpenseSettlement from "./ExpenseSettlement";
import ExpenseSummary from "./ExpenseSummary";
import {
    createExpense,
    deleteExpense,
    getExpenses,
    saveExpenseOrder,
    updateExpense
} from "@/services/expenseService";
import {
    calculateExpenseSummary,
    calculateSettlement,
    getExpensesForDay,
    groupExpensesByDay
} from "@/utils/expenseUtils";
import {
    calculateTripDays,
    getTripDateInputValue
} from "@/utils/dateUtils";
import {
    renumberSortOrder,
    reorderItems
} from "@/utils/orderUtils";

function Expense({ trip }) {
    const [expenses, setExpenses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMode, setDialogMode] = useState("create");
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [dialogError, setDialogError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [isReordering, setIsReordering] = useState(false);
    const [defaultExpenseDate, setDefaultExpenseDate] = useState("");

    const refreshExpenses = useCallback(async () => {
        const items = await getExpenses(trip.id);
        setExpenses(items);
    }, [trip.id]);

    useEffect(() => {
        async function fetchExpenses() {
            setIsLoading(true);
            setError("");

            try {
                await refreshExpenses();
            } catch (fetchError) {
                console.error(fetchError);
                setError(fetchError.message);
            } finally {
                setIsLoading(false);
            }
        }

        fetchExpenses();
    }, [refreshExpenses]);

    function openCreate(expenseDate) {
        setSelectedExpense(null);
        setDialogMode("create");
        setDefaultExpenseDate(expenseDate || trip.start_date);
        setDialogError("");
        setDialogOpen(true);
    }

    function openEdit(expense) {
        setSelectedExpense(expense);
        setDialogMode("edit");
        setDefaultExpenseDate(expense.expense_date);
        setDialogError("");
        setDialogOpen(true);
    }

    function closeDialog() {
        if (isSaving) return;

        setDialogOpen(false);
        setSelectedExpense(null);
        setDialogError("");
    }

    async function handleSave(form) {
        if (isSaving) return;

        setIsSaving(true);
        setDialogError("");

        try {
            if (dialogMode === "create") {
                await createExpense(trip.id, form);
            } else {
                await updateExpense(selectedExpense.id, form);
            }

            await refreshExpenses();
            setDialogOpen(false);
            setSelectedExpense(null);
        } catch (saveError) {
            console.error(saveError);
            setDialogError(saveError.message);
        } finally {
            setIsSaving(false);
        }
    }

    function openDelete(expense) {
        setSelectedExpense(expense);
        setDeleteError("");
        setDeleteOpen(true);
    }

    async function handleDelete() {
        if (isDeleting || !selectedExpense) return;

        setIsDeleting(true);
        setDeleteError("");

        try {
            await deleteExpense(selectedExpense.id);
            await refreshExpenses();
            setDeleteOpen(false);
            setSelectedExpense(null);
        } catch (deleteExpenseError) {
            console.error(deleteExpenseError);
            setDeleteError(deleteExpenseError.message);
        } finally {
            setIsDeleting(false);
        }
    }

    async function handleReorder(day, sourceId, targetId) {
        if (isReordering) return;

        const groupedExpenses = groupExpensesByDay(expenses, trip);
        const dayExpenses = getExpensesForDay(groupedExpenses, day);
        const reorderedExpenses = renumberSortOrder(
            reorderItems(dayExpenses, sourceId, targetId)
        );
        const previousOrderById = new Map(
            dayExpenses.map((expense) => [expense.id, expense.sort_order])
        );
        const reorderedById = new Map(
            reorderedExpenses.map((expense) => [expense.id, expense.sort_order])
        );
        const expenseDate = getTripDateInputValue(trip.start_date, day);

        setExpenses((currentExpenses) =>
            currentExpenses.map((expense) =>
                reorderedById.has(expense.id)
                    ? {
                        ...expense,
                        sort_order: reorderedById.get(expense.id)
                    }
                    : expense
            )
        );
        setIsReordering(true);
        setError("");

        try {
            const savedExpenses = await saveExpenseOrder(trip.id, {
                expense_date: expenseDate,
                expense_ids: reorderedExpenses.map((expense) => expense.id)
            });
            const savedOrderById = new Map(
                savedExpenses.map((expense) => [expense.id, expense.sort_order])
            );

            setExpenses((currentExpenses) =>
                currentExpenses.map((expense) =>
                    savedOrderById.has(expense.id)
                        ? {
                            ...expense,
                            sort_order: savedOrderById.get(expense.id)
                        }
                        : expense
                )
            );
        } catch (reorderError) {
            setExpenses((currentExpenses) =>
                currentExpenses.map((expense) =>
                    previousOrderById.has(expense.id)
                        ? {
                            ...expense,
                            sort_order: previousOrderById.get(expense.id)
                        }
                        : expense
                )
            );
            console.error(reorderError);
            setError(reorderError.message);
        } finally {
            setIsReordering(false);
        }
    }

    const summary = calculateExpenseSummary(expenses);
    const settlement = calculateSettlement(expenses);
    const groupedExpenses = groupExpensesByDay(expenses, trip);
    const totalDays = calculateTripDays(trip.start_date, trip.end_date);
    return (
        <div className="space-y-6">
            {error && !dialogOpen && !deleteOpen && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            <ExpenseSummary summary={summary} />

            <ExpenseSettlement settlement={settlement} />

            <div className="flex justify-end">
                <button
                    type="button"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    onClick={() => openCreate()}
                >
                    + 지출 추가
                </button>
            </div>

            {isLoading ? (
                <div className="rounded-lg bg-gray-50 p-6 text-center text-muted-foreground">
                    불러오는 중...
                </div>
            ) : (
                <div className="space-y-6">
                    {Array.from({ length: totalDays }, (_, index) => {
                        const day = index + 1;
                        const date = getTripDateInputValue(
                            trip.start_date,
                            day
                        );
                        const items = getExpensesForDay(groupedExpenses, day);

                        return (
                            <ExpenseSection
                                key={day}
                                day={day}
                                date={date}
                                items={items}
                                reorderDisabled={isReordering}
                                onAdd={openCreate}
                                onEdit={openEdit}
                                onDelete={openDelete}
                                onReorder={handleReorder}
                            />
                        );
                    })}
                </div>
            )}

            <ExpenseDialog
                open={dialogOpen}
                mode={dialogMode}
                expense={selectedExpense}
                trip={trip}
                defaultExpenseDate={defaultExpenseDate}
                isSaving={isSaving}
                error={dialogError}
                onClose={closeDialog}
                onSave={handleSave}
            />

            <ConfirmDialog
                open={deleteOpen}
                title="지출을 삭제하시겠습니까?"
                description={
                    selectedExpense
                        ? `"${selectedExpense.title}" 지출을 삭제합니다.`
                        : ""
                }
                confirmLabel="삭제"
                isProcessing={isDeleting}
                error={deleteError}
                onCancel={() => {
                    if (isDeleting) return;

                    setDeleteOpen(false);
                    setSelectedExpense(null);
                    setDeleteError("");
                }}
                onConfirm={handleDelete}
            />
        </div>
    );
}

export default Expense;
