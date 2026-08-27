import { useEffect, useId, useRef } from "react";

import PreparationForm from "./PreparationForm";

const TYPE_LABELS = { TODO: "해야 할 일", PACKING: "준비물" };

function PreparationDialog({ open, mode = "create", item, defaultType = "TODO", isSaving, error, onClose, onSave }) {
    const dialogRef = useRef(null);
    const isSavingRef = useRef(isSaving);
    const onCloseRef = useRef(onClose);
    const titleId = useId();
    const isCreateMode = mode === "create";
    const dialogTitle = isCreateMode
        ? `${TYPE_LABELS[defaultType] || "준비 항목"} 추가`
        : "준비 항목 수정";

    isSavingRef.current = isSaving;
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return undefined;

        const previouslyFocused = document.activeElement;
        function handleKeyDown(event) {
            if (event.key === "Escape" && !isSavingRef.current) {
                event.preventDefault();
                onCloseRef.current();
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
                if (event.target === event.currentTarget && !isSaving) onClose();
            }}
        >
            <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="max-h-[90vh] w-[600px] max-w-full overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 id={titleId} className="text-xl font-bold">{dialogTitle}</h2>
                    <button type="button" aria-label={`${dialogTitle} 닫기`} disabled={isSaving} onClick={onClose} className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-gray-100 disabled:opacity-40">×</button>
                </div>
                <PreparationForm
                    initialValues={isCreateMode ? null : item}
                    defaultType={defaultType}
                    submitLabel={isCreateMode ? "추가" : "저장"}
                    isSaving={isSaving}
                    serverError={error}
                    onSave={onSave}
                    onCancel={onClose}
                />
            </div>
        </div>
    );
}

export default PreparationDialog;
