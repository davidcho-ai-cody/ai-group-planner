import { useEffect, useState } from "react";

function splitDateTime(value, defaultDate) {
    if (!value) {
        return {
            date: defaultDate,
            time: ""
        };
    }

    const [date, time = ""] = value.split("T");

    return {
        date,
        time: time.slice(0, 5)
    };
}

function getInitialForm(schedule, defaultDate) {
    if (!schedule) {
        return {
            start_date: defaultDate,
            start_time: "",
            end_date: defaultDate,
            end_time: "",
            title: "",
            location: "",
            category: "TRANSPORT",
            content: "",
            memo: ""
        };
    }

    const startDateTime = splitDateTime(schedule.start_time, defaultDate);
    const endDateTime = splitDateTime(schedule.end_time, defaultDate);

    return {
        start_date: startDateTime.date,
        start_time: startDateTime.time,
        end_date: endDateTime.date,
        end_time: endDateTime.time,
        title: schedule.title || "",
        location: schedule.location || "",
        category: schedule.category || "TRANSPORT",
        content: schedule.content || "",
        memo: schedule.memo || ""
    };
}

function ScheduleForm({
    schedule,
    defaultDate = "",
    serverError = "",
    onSave,
    onCancel
}) {

    const [form, setForm] = useState(getInitialForm(schedule, defaultDate));
    const [errors, setErrors] = useState({});

    useEffect(() => {

        setForm(getInitialForm(schedule, defaultDate));
        setErrors({});

    }, [schedule, defaultDate]);

    function handleChange(e) {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

        setErrors({

            ...errors,

            [e.target.name]: undefined

        });

    }

    function validateForm() {

        const nextErrors = {};

        if (!form.title.trim()) {
            nextErrors.title = "제목을 입력해주세요.";
        }

        if (!form.start_date) {
            nextErrors.start_date = "날짜를 선택해주세요.";
        }

        if (!form.start_time) {
            nextErrors.start_time = "시작시간을 입력해주세요.";
        }

        if (!form.end_date) {
            nextErrors.end_date = "날짜를 선택해주세요.";
        }

        if (!form.end_time) {
            nextErrors.end_time = "종료시간을 입력해주세요.";
        }

        return nextErrors;

    }

    function handleSave() {

        const nextErrors = validateForm();

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        onSave({
            start_time: `${form.start_date}T${form.start_time}`,
            end_time: `${form.end_date}T${form.end_time}`,
            title: form.title.trim(),
            location: form.location,
            category: form.category,
            content: form.content,
            memo: form.memo
        });

    }

    return (

        <div className="space-y-5">

            {serverError && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                    {serverError}
                </div>
            )}

            {/* 시간 */}

            <div className="grid grid-cols-2 gap-4">

                <div>

                    <label className="block mb-1 font-medium">

                        🕘 시작시간

                    </label>

                    <input

                        type="date"

                        name="start_date"

                        value={form.start_date}

                        onChange={handleChange}

                        className="w-full border rounded-lg p-2"

                    />

                    {errors.start_date && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.start_date}
                        </p>
                    )}

                    <input

                        type="time"

                        name="start_time"

                        value={form.start_time}

                        onChange={handleChange}

                        className="mt-2 w-full border rounded-lg p-2"

                    />

                    {errors.start_time && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.start_time}
                        </p>
                    )}

                </div>

                <div>

                    <label className="block mb-1 font-medium">

                        🕘 종료시간

                    </label>

                    <input

                        type="date"

                        name="end_date"

                        value={form.end_date}

                        onChange={handleChange}

                        className="w-full border rounded-lg p-2"

                    />

                    {errors.end_date && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.end_date}
                        </p>
                    )}

                    <input

                        type="time"

                        name="end_time"

                        value={form.end_time}

                        onChange={handleChange}

                        className="mt-2 w-full border rounded-lg p-2"

                    />

                    {errors.end_time && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.end_time}
                        </p>
                    )}

                </div>

            </div>

            {/* 제목 */}

            <div>

                <label className="block mb-1 font-medium">

                    📝 제목

                </label>

                <input

                    name="title"

                    value={form.title}

                    onChange={handleChange}

                    className="w-full border rounded-lg p-2"

                    placeholder="예) 호텔 체크인"

                />

                {errors.title && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.title}
                    </p>
                )}

            </div>

            {/* 장소 */}

            <div>

                <label className="block mb-1 font-medium">

                    📍 장소

                </label>

                <input

                    name="location"

                    value={form.location}

                    onChange={handleChange}

                    className="w-full border rounded-lg p-2"

                    placeholder="예) The OneFive Hotel"

                />

            </div>

            {/* 카테고리 */}

            <div>

                <label className="block mb-1 font-medium">

                    🏷 카테고리

                </label>

                <select

                    name="category"

                    value={form.category}

                    onChange={handleChange}

                    className="w-full border rounded-lg p-2"

                >

                    <option value="TRANSPORT">🚗 이동</option>

                    <option value="FLIGHT">✈ 항공</option>

                    <option value="HOTEL">🏨 숙소</option>

                    <option value="FOOD">🍜 식사</option>

                    <option value="SHOPPING">🛍 쇼핑</option>

                    <option value="TOUR">📸 관광</option>

                </select>

            </div>

            {/* 내용 */}

            <div>

                <label className="block mb-1 font-medium">

                    📄 일정 설명

                </label>

                <textarea

                    rows="3"

                    name="content"

                    value={form.content}

                    onChange={handleChange}

                    className="w-full border rounded-lg p-2"

                    placeholder="일정에 대한 상세 내용을 입력하세요."

                />

            </div>

            {/* 메모 */}

            <div>

                <label className="block mb-1 font-medium">

                    💬 메모

                </label>

                <textarea

                    rows="2"

                    name="memo"

                    value={form.memo}

                    onChange={handleChange}

                    className="w-full border rounded-lg p-2"

                    placeholder="예약번호, 준비물 등을 입력하세요."

                />

            </div>

            {/* 버튼 */}

            <div className="flex justify-between items-center pt-3">

                <button

                    type="button"

                    className="
                        px-4
                        py-2
                        rounded-lg
                        bg-violet-600
                        text-white
                        hover:bg-violet-700
                    "

                >

                    ✨ AI로 작성

                </button>

                <div className="flex gap-3">

                    <button

                        type="button"

                        onClick={onCancel}

                        className="
                            px-4
                            py-2
                            border
                            rounded-lg
                        "

                    >

                        취소

                    </button>

                    <button

                        type="button"

                        onClick={handleSave}

                        className="
                            px-4
                            py-2
                            rounded-lg
                            bg-blue-600
                            text-white
                            hover:bg-blue-700
                        "

                    >

                        💾 저장

                    </button>

                </div>

            </div>

        </div>

    );

}

export default ScheduleForm;
