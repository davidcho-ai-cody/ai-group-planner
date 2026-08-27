import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    EXPENSE_CATEGORIES,
    getDefaultExpenseDate
} from "@/utils/expenseUtils";

function getInitialForm(expense, trip, defaultExpenseDate) {
    if (!expense) {
        return {
            title: "",
            amount: "",
            category: "FOOD",
            payer: "",
            expense_date: defaultExpenseDate || getDefaultExpenseDate(trip),
            memo: ""
        };
    }

    return {
        title: expense.title || "",
        amount: String(expense.amount || ""),
        category: expense.category || "FOOD",
        payer: expense.payer || "",
        expense_date: expense.expense_date || getDefaultExpenseDate(trip),
        memo: expense.memo || ""
    };
}

function validateExpenseForm(form, trip) {
    const errors = {};
    const amount = Number(form.amount);

    if (!form.title.trim()) {
        errors.title = "제목을 입력해주세요.";
    }

    if (!form.amount) {
        errors.amount = "금액을 입력해주세요.";
    } else if (!Number.isFinite(amount) || amount <= 0) {
        errors.amount = "금액은 0보다 큰 숫자로 입력해주세요.";
    }

    if (!form.category) {
        errors.category = "카테고리를 선택해주세요.";
    }

    if (!form.payer.trim()) {
        errors.payer = "결제자를 입력해주세요.";
    }

    if (!form.expense_date) {
        errors.expense_date = "지출 날짜를 선택해주세요.";
    } else if (
        trip?.start_date &&
        form.expense_date < trip.start_date
    ) {
        errors.expense_date = "지출 날짜는 여행 시작일 이후여야 합니다.";
    } else if (
        trip?.end_date &&
        form.expense_date > trip.end_date
    ) {
        errors.expense_date = "지출 날짜는 여행 종료일 이전이어야 합니다.";
    }

    if (form.memo.trim().length > 500) {
        errors.memo = "메모는 500자 이하로 입력해주세요.";
    }

    return errors;
}

function ExpenseForm({
    expense,
    trip,
    defaultExpenseDate = "",
    submitLabel = "저장",
    isSaving,
    serverError,
    onSave,
    onCancel
}) {
    const [form, setForm] = useState(
        getInitialForm(expense, trip, defaultExpenseDate)
    );
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setForm(getInitialForm(expense, trip, defaultExpenseDate));
        setErrors({});
    }, [defaultExpenseDate, expense, trip]);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value
        }));
        setErrors((currentErrors) => ({
            ...currentErrors,
            [name]: undefined
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = validateExpenseForm(form, trip);

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        onSave({
            title: form.title.trim(),
            amount: Number(form.amount),
            category: form.category,
            payer: form.payer.trim(),
            expense_date: form.expense_date,
            memo: form.memo.trim() || null,
            schedule_id: expense?.schedule_id || null
        });
    }

    return (
        <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            {serverError && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                    {serverError}
                </div>
            )}

            <div>
                <label
                    htmlFor="expense-title"
                    className="mb-1 block font-medium"
                >
                    제목
                </label>

                <input
                    id="expense-title"
                    name="title"
                    value={form.title}
                    maxLength={100}
                    autoFocus
                    disabled={isSaving}
                    onChange={handleChange}
                    className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                    placeholder="예: 점심 식사"
                />

                {errors.title && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.title}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="expense-amount"
                        className="mb-1 block font-medium"
                    >
                        금액
                    </label>

                    <input
                        id="expense-amount"
                        type="number"
                        name="amount"
                        min="0"
                        step="100"
                        value={form.amount}
                        disabled={isSaving}
                        onChange={handleChange}
                        className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                        placeholder="예: 48000"
                    />

                    {errors.amount && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.amount}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="expense-payer"
                        className="mb-1 block font-medium"
                    >
                        결제자
                    </label>

                    <input
                        id="expense-payer"
                        name="payer"
                        value={form.payer}
                        maxLength={50}
                        disabled={isSaving}
                        onChange={handleChange}
                        className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                        placeholder="예: David"
                    />

                    {errors.payer && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.payer}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <p className="mb-2 font-medium">카테고리</p>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {EXPENSE_CATEGORIES.map((category) => (
                        <label
                            key={category.value}
                            className={`cursor-pointer rounded-lg border p-3 text-sm ${
                                form.category === category.value
                                    ? "border-blue-500 bg-blue-50"
                                    : "hover:bg-gray-50"
                            }`}
                        >
                            <span className="flex items-center gap-2">
                                <input
                                    type="radio"
                                    name="category"
                                    value={category.value}
                                    checked={form.category === category.value}
                                    disabled={isSaving}
                                    onChange={handleChange}
                                />
                                <span>
                                    {category.icon} {category.label}
                                </span>
                            </span>
                        </label>
                    ))}
                </div>

                {errors.category && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.category}
                    </p>
                )}
            </div>

            <div>
                <label
                    htmlFor="expense-date"
                    className="mb-1 block font-medium"
                >
                    지출 날짜
                </label>

                <input
                    id="expense-date"
                    type="date"
                    name="expense_date"
                    value={form.expense_date}
                    min={trip?.start_date || undefined}
                    max={trip?.end_date || undefined}
                    disabled={isSaving}
                    onChange={handleChange}
                    className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                />

                {errors.expense_date && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.expense_date}
                    </p>
                )}
            </div>

            <div>
                <label
                    htmlFor="expense-memo"
                    className="mb-1 block font-medium"
                >
                    메모
                </label>

                <textarea
                    id="expense-memo"
                    name="memo"
                    rows="3"
                    value={form.memo}
                    maxLength={500}
                    disabled={isSaving}
                    onChange={handleChange}
                    className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                    placeholder="영수증, 장소, 공유할 내용 등을 적어두세요."
                />

                <div className="mt-1 flex justify-between gap-3 text-sm">
                    <span className="text-red-600">{errors.memo}</span>
                    <span className="text-muted-foreground">
                        {form.memo.length}/500
                    </span>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
                <Button
                    type="button"
                    variant="secondary"
                    disabled={isSaving}
                    onClick={onCancel}
                >
                    취소
                </Button>

                <Button type="submit" disabled={isSaving}>
                    {isSaving ? `${submitLabel} 중...` : submitLabel}
                </Button>
            </div>
        </form>
    );
}

export default ExpenseForm;
