import {
    Button
} from "@/components/ui/button";

function ConfirmDialog({

    open,

    title,

    description,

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

                <div
                    className="
                        flex
                        justify-end
                        gap-3
                    "
                >

                    <Button
                        variant="secondary"
                        onClick={onCancel}
                    >

                        취소

                    </Button>

                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                    >

                        삭제

                    </Button>

                </div>

            </div>

        </div>

    );

}

export default ConfirmDialog;