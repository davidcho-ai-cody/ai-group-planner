import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const PREPARATION_TYPES = [
    { value: "TODO", label: "해야 할 일", description: "여행 전에 완료해야 하는 일" },
    { value: "PACKING", label: "준비물", description: "여행에 가져가야 하는 물건" }
];

function getInitialForm(initialValues, defaultType) {
    return {
        type: initialValues?.type || defaultType || "TODO",
        title: initialValues?.title || "",
        description: initialValues?.description || ""
    };
}

function validateForm(form) {
    const errors = {};
    if (!PREPARATION_TYPES.some(({ value }) => value === form.type)) errors.type = "종류를 선택해 주세요.";
    if (!form.title.trim()) errors.title = "제목을 입력해 주세요.";
    else if (form.title.trim().length > 100) errors.title = "제목은 100자 이하로 입력해 주세요.";
    if (form.description.trim().length > 500) errors.description = "설명은 500자 이하로 입력해 주세요.";
    return errors;
}

function PreparationForm({ initialValues, defaultType = "TODO", submitLabel = "저장", isSaving, serverError, onSave, onCancel }) {
    const [form, setForm] = useState(getInitialForm(initialValues, defaultType));
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setForm(getInitialForm(initialValues, defaultType));
        setErrors({});
    }, [defaultType, initialValues]);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        const validationErrors = validateForm(form);
        if (Object.keys(validationErrors).length) {
            setErrors(validationErrors);
            return;
        }
        onSave({ type: form.type, title: form.title.trim(), description: form.description.trim() || null });
    }

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
            {serverError && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</div>}
            <fieldset disabled={isSaving}>
                <legend className="mb-2 font-medium">종류</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PREPARATION_TYPES.map((type) => (
                        <label key={type.value} className={`cursor-pointer rounded-lg border p-3 ${form.type === type.value ? "border-blue-500 bg-blue-50" : "hover:bg-gray-50"}`}>
                            <span className="flex items-start gap-3">
                                <input type="radio" name="type" value={type.value} checked={form.type === type.value} onChange={handleChange} className="mt-1" />
                                <span><span className="block font-medium">{type.label}</span><span className="block text-sm text-muted-foreground">{type.description}</span></span>
                            </span>
                        </label>
                    ))}
                </div>
                {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
            </fieldset>

            <div>
                <label htmlFor="preparation-title" className="mb-1 block font-medium">제목</label>
                <input id="preparation-title" name="title" value={form.title} maxLength={100} autoFocus disabled={isSaving} onChange={handleChange} className="w-full rounded-lg border p-2 disabled:bg-gray-100" placeholder={form.type === "TODO" ? "예: Visit Japan 등록" : "예: 여권"} />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            <div>
                <label htmlFor="preparation-description" className="mb-1 block font-medium">설명</label>
                <textarea id="preparation-description" name="description" rows="4" value={form.description} maxLength={500} disabled={isSaving} onChange={handleChange} className="w-full rounded-lg border p-2 disabled:bg-gray-100" placeholder="필요한 세부 내용을 입력하세요." />
                <div className="mt-1 flex justify-between text-sm"><span className="text-red-600">{errors.description}</span><span className="text-muted-foreground">{form.description.length}/500</span></div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
                <Button type="button" variant="secondary" disabled={isSaving} onClick={onCancel}>취소</Button>
                <Button type="submit" disabled={isSaving}>{isSaving ? `${submitLabel} 중...` : submitLabel}</Button>
            </div>
        </form>
    );
}

export default PreparationForm;
