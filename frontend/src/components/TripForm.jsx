import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const EMPTY_FORM = {
    title: "",
    description: "",
    start_date: "",
    end_date: ""
};

function getInitialForm(initialValues) {
    if (!initialValues) {
        return EMPTY_FORM;
    }

    return {
        title: initialValues.title || "",
        description: initialValues.description || "",
        start_date: initialValues.start_date || "",
        end_date: initialValues.end_date || ""
    };
}

function validateTripForm(form) {
    const errors = {};
    const title = form.title.trim();
    const description = form.description.trim();

    if (!title) {
        errors.title = "여행 제목을 입력해주세요.";
    } else if (title.length > 100) {
        errors.title = "여행 제목은 100자 이하로 입력해주세요.";
    }

    if (description.length > 500) {
        errors.description = "여행 설명은 500자 이하로 입력해주세요.";
    }

    if (!form.start_date) {
        errors.start_date = "시작일을 선택해주세요.";
    }

    if (!form.end_date) {
        errors.end_date = "종료일을 선택해주세요.";
    }

    if (
        form.start_date &&
        form.end_date &&
        form.start_date > form.end_date
    ) {
        errors.end_date = "종료일은 시작일보다 빠를 수 없습니다.";
    }

    return errors;
}

function TripForm({
    initialValues,
    submitLabel = "저장",
    isSaving,
    serverError,
    onSave,
    onCancel
}) {
    const [form, setForm] = useState(
        getInitialForm(initialValues)
    );
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setForm(getInitialForm(initialValues));
        setErrors({});
    }, [initialValues]);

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

        const validationErrors = validateTripForm(form);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        onSave({
            title: form.title.trim(),
            description: form.description.trim() || null,
            start_date: form.start_date,
            end_date: form.end_date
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
                    htmlFor="trip-title"
                    className="mb-1 block font-medium"
                >
                    여행 제목
                </label>

                <input
                    id="trip-title"
                    name="title"
                    value={form.title}
                    maxLength={100}
                    autoFocus
                    disabled={isSaving}
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={
                        errors.title ? "trip-title-error" : undefined
                    }
                    onChange={handleChange}
                    className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                />

                {errors.title && (
                    <p
                        id="trip-title-error"
                        className="mt-1 text-sm text-red-600"
                    >
                        {errors.title}
                    </p>
                )}
            </div>

            <div>
                <label
                    htmlFor="trip-description"
                    className="mb-1 block font-medium"
                >
                    여행 설명
                </label>

                <textarea
                    id="trip-description"
                    name="description"
                    rows="4"
                    value={form.description}
                    maxLength={500}
                    disabled={isSaving}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                        errors.description
                            ? "trip-description-error"
                            : undefined
                    }
                    onChange={handleChange}
                    className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                />

                <div className="mt-1 flex justify-between gap-3 text-sm">
                    <div>
                        {errors.description && (
                            <p
                                id="trip-description-error"
                                className="text-red-600"
                            >
                                {errors.description}
                            </p>
                        )}
                    </div>

                    <span className="text-muted-foreground">
                        {form.description.length}/500
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="trip-start-date"
                        className="mb-1 block font-medium"
                    >
                        시작일
                    </label>

                    <input
                        id="trip-start-date"
                        type="date"
                        name="start_date"
                        value={form.start_date}
                        disabled={isSaving}
                        aria-invalid={Boolean(errors.start_date)}
                        aria-describedby={
                            errors.start_date
                                ? "trip-start-date-error"
                                : undefined
                        }
                        onChange={handleChange}
                        className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                    />

                    {errors.start_date && (
                        <p
                            id="trip-start-date-error"
                            className="mt-1 text-sm text-red-600"
                        >
                            {errors.start_date}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="trip-end-date"
                        className="mb-1 block font-medium"
                    >
                        종료일
                    </label>

                    <input
                        id="trip-end-date"
                        type="date"
                        name="end_date"
                        value={form.end_date}
                        min={form.start_date || undefined}
                        disabled={isSaving}
                        aria-invalid={Boolean(errors.end_date)}
                        aria-describedby={
                            errors.end_date
                                ? "trip-end-date-error"
                                : undefined
                        }
                        onChange={handleChange}
                        className="w-full rounded-lg border p-2 disabled:bg-gray-100"
                    />

                    {errors.end_date && (
                        <p
                            id="trip-end-date-error"
                            className="mt-1 text-sm text-red-600"
                        >
                            {errors.end_date}
                        </p>
                    )}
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

                <Button
                    type="submit"
                    disabled={isSaving}
                >
                    {isSaving ? `${submitLabel} 중...` : submitLabel}
                </Button>
            </div>
        </form>
    );
}

export default TripForm;
