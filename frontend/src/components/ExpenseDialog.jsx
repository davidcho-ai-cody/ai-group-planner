import ExpenseForm from "./ExpenseForm";

function ExpenseDialog({
    open,
    mode = "create",
    expense,
    trip,
    defaultExpenseDate,
    isSaving,
    error,
    onClose,
    onSave
}) {
    if (!open) return null;

    const title = mode === "create" ? "지출 추가" : "지출 수정";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div
                role="dialog"
                aria-modal="true"
                className="max-h-[90vh] w-[600px] max-w-full overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold">{title}</h2>

                    <button
                        type="button"
                        aria-label={`${title} 창 닫기`}
                        disabled={isSaving}
                        onClick={onClose}
                        className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40"
                    >
                        ×
                    </button>
                </div>

                <ExpenseForm
                    expense={mode === "create" ? null : expense}
                    trip={trip}
                    defaultExpenseDate={defaultExpenseDate}
                    submitLabel={mode === "create" ? "지출 추가" : "저장"}
                    isSaving={isSaving}
                    serverError={error}
                    onSave={onSave}
                    onCancel={onClose}
                />
            </div>
        </div>
    );
}

export default ExpenseDialog;
