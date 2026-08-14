import { useEffect, useState } from "react";

function ScheduleForm({
    schedule,
    onSave,
    onCancel
}) {

    const [form, setForm] = useState({

        start_time: "",

        end_time: "",

        title: "",

        location: "",

        category: "TRANSPORT",

        content: "",

        memo: ""

    });

    useEffect(() => {

        if (!schedule) return;

        setForm({

            start_time: schedule.start_time || "",

            end_time: schedule.end_time || "",

            title: schedule.title || "",

            location: schedule.location || "",

            category: schedule.category || "TRANSPORT",

            content: schedule.content || "",

            memo: schedule.memo || ""

        });

    }, [schedule]);

    function handleChange(e) {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

    }

    return (

        <div className="space-y-5">

            {/* 시간 */}

            <div className="grid grid-cols-2 gap-4">

                <div>

                    <label className="block mb-1 font-medium">

                        🕘 시작시간

                    </label>

                    <input

                        type="datetime-local"

                        name="start_time"

                        value={form.start_time}

                        onChange={handleChange}

                        className="w-full border rounded-lg p-2"

                    />

                </div>

                <div>

                    <label className="block mb-1 font-medium">

                        🕘 종료시간

                    </label>

                    <input

                        type="datetime-local"

                        name="end_time"

                        value={form.end_time}

                        onChange={handleChange}

                        className="w-full border rounded-lg p-2"

                    />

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

                        onClick={() => onSave(form)}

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