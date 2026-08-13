import { useState } from "react";

function ScheduleForm({
    onSave,
    onCancel
}) {

    const [form, setForm] = useState({

        title: "",

        location: "",

        content: "",

        memo: "",

        category: "TRANSPORT",

        day_no: 1

    });

    function handleChange(e) {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

    }

    return (

        <>

            <div className="space-y-4">

                <input

                    name="title"

                    placeholder="제목"

                    className="w-full border rounded p-2"

                    value={form.title}

                    onChange={handleChange}

                />

                <input

                    name="location"

                    placeholder="장소"

                    className="w-full border rounded p-2"

                    value={form.location}

                    onChange={handleChange}

                />

                <textarea

                    name="content"

                    placeholder="내용"

                    className="w-full border rounded p-2"

                    value={form.content}

                    onChange={handleChange}

                />

                <textarea

                    name="memo"

                    placeholder="메모"

                    className="w-full border rounded p-2"

                    value={form.memo}

                    onChange={handleChange}

                />

                <select

                    name="category"

                    className="w-full border rounded p-2"

                    value={form.category}

                    onChange={handleChange}

                >

                    <option value="TRANSPORT">이동</option>

                    <option value="FLIGHT">항공</option>

                    <option value="HOTEL">숙소</option>

                    <option value="FOOD">식사</option>

                    <option value="SHOPPING">쇼핑</option>

                    <option value="TOUR">관광</option>

                </select>

            </div>

            <div
                className="
                    flex
                    justify-end
                    gap-3
                    mt-6
                "
            >

                <button

                    onClick={onCancel}

                    className="
                        px-4
                        py-2
                        border
                        rounded
                    "

                >

                    취소

                </button>

                <button

                    onClick={() => onSave(form)}

                    className="
                        px-4
                        py-2
                        rounded
                        bg-blue-600
                        text-white
                    "

                >

                    저장

                </button>

            </div>

        </>

    );

}

export default ScheduleForm;