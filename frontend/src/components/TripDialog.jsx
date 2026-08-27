import { useEffect, useId, useRef } from "react";

import TripForm from "./TripForm";

const FOCUSABLE_ELEMENTS = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
].join(",");

function TripDialog({
    open,
    mode = "edit",
    trip,
    isSaving,
    error,
    onClose,
    onSave
}) {
    const dialogRef = useRef(null);
    const isSavingRef = useRef(isSaving);
    const onCloseRef = useRef(onClose);
    const titleId = useId();
    const isCreateMode = mode === "create";
    const dialogTitle = isCreateMode ? "여행 만들기" : "여행 수정";

    isSavingRef.current = isSaving;
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return undefined;

        const previouslyFocused = document.activeElement;

        function handleKeyDown(event) {
            if (event.key === "Escape" && !isSavingRef.current) {
                event.preventDefault();
                onCloseRef.current();
                return;
            }

            if (event.key !== "Tab" || !dialogRef.current) {
                return;
            }

            const focusableElements = Array.from(
                dialogRef.current.querySelectorAll(FOCUSABLE_ELEMENTS)
            );

            if (focusableElements.length === 0) {
                event.preventDefault();
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement = focusableElements.at(-1);

            if (
                event.shiftKey &&
                document.activeElement === firstElement
            ) {
                event.preventDefault();
                lastElement.focus();
            } else if (
                !event.shiftKey &&
                document.activeElement === lastElement
            ) {
                event.preventDefault();
                firstElement.focus();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            previouslyFocused?.focus();
        };
    }, [open]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSaving) {
                    onClose();
                }
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="max-h-[90vh] w-[600px] max-w-full overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2
                        id={titleId}
                        className="text-xl font-bold"
                    >
                        {dialogTitle}
                    </h2>

                    <button
                        type="button"
                        aria-label={`${dialogTitle} 창 닫기`}
                        disabled={isSaving}
                        onClick={onClose}
                        className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40"
                    >
                        ×
                    </button>
                </div>

                <TripForm
                    initialValues={isCreateMode ? null : trip}
                    submitLabel={isCreateMode ? "여행 만들기" : "저장"}
                    isSaving={isSaving}
                    serverError={error}
                    onSave={onSave}
                    onCancel={onClose}
                />
            </div>
        </div>
    );
}

export default TripDialog;
