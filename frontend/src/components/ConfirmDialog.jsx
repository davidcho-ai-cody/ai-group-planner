import {
    Button
} from "@/components/ui/button";

function ConfirmDialog({

    open,

    title,

    description,

    confirmLabel = "삭제",

    confirmVariant = "destructive",

    processingLabel = "처리 중...",

    isProcessing = false,

    error = "",

    onCancel,

    onConfirm

}) {

    if (!open) return null;

    return (

        <div
            className="
                fixed
                inset-0
                bg-black/40
                flex
                items-center
                justify-center
                z-50
            "
        >

            <div
                role="dialog"
                aria-modal="true"
                className="
                    bg-white
                    rounded-xl
                    p-6
                    shadow-xl
                    w-[420px]
                    max-w-[95%]
                "
            >

                <h2
                    className="
                        text-xl
                        font-bold
                        mb-3
                    "
                >

                    {title}

                </h2>

                <p
                    className="
                        text-muted-foreground
                        mb-6
                    "
                >

                    {description}

                </p>

                {error && (

                    <p
                        role="alert"
                        className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >

                        {error}

                    </p>

                )}

                <div
                    className="
                        flex
                        justify-end
                        gap-3
                    "
                >

                    <Button
                        type="button"
                        variant="secondary"
                        disabled={isProcessing}
                        onClick={onCancel}
                    >

                        취소

                    </Button>

                    <Button
                        type="button"
                        variant={confirmVariant}
                        disabled={isProcessing}
                        onClick={onConfirm}
                    >

                        {isProcessing ? processingLabel : confirmLabel}

                    </Button>

                </div>

            </div>

        </div>

    );

}

export default ConfirmDialog;
