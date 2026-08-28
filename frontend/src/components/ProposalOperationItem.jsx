const OPERATION_STYLES = {
    CREATE: ["+", "추가", "border-emerald-200 bg-emerald-50 text-emerald-800"],
    UPDATE: ["✎", "수정", "border-blue-200 bg-blue-50 text-blue-800"],
    DELETE: ["🗑", "삭제", "border-red-200 bg-red-50 text-red-800"],
    MOVE_DAY: ["📅", "날짜 이동", "border-violet-200 bg-violet-50 text-violet-800"],
    DUPLICATE: ["⧉", "복제", "border-amber-200 bg-amber-50 text-amber-800"],
    CHECK: ["☑", "완료", "border-teal-200 bg-teal-50 text-teal-800"],
    UNCHECK: ["☐", "완료 취소", "border-gray-200 bg-gray-50 text-gray-700"]
};

const FIELD_LABELS = {
    id: "ID",
    schedule_id: "일정 ID",
    title: "제목",
    day_no: "DAY",
    start_time: "시작 시간",
    end_time: "종료 시간",
    location: "장소",
    category: "카테고리",
    content: "설명",
    memo: "메모",
    before: "변경 전",
    after: "변경 후"
};

function formatValue(value) {
    if (value === null || value === undefined || value === "") return "없음";
    if (typeof value === "boolean") return value ? "예" : "아니요";
    if (typeof value === "object") {
        return Object.entries(value)
            .map(([key, item]) => `${FIELD_LABELS[key] ?? key}: ${formatValue(item)}`)
            .join(", ");
    }
    return String(value);
}

function ProposalOperationItem({ operation }) {
    const [icon, label, colorClass] = OPERATION_STYLES[operation.operation_type]
        ?? ["•", operation.operation_type, "border-gray-200 bg-gray-50 text-gray-700"];
    const changes = Object.entries(operation.changes ?? {});
    const title = operation.changes?.title
        ?? operation.changes?.schedule_title
        ?? `${operation.target} 제안`;

    return (
        <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-full border text-base ${colorClass}`}>
                        {icon}
                    </span>
                    <div className="min-w-0">
                        <p className="font-semibold text-gray-900">{title}</p>
                        <p className="text-xs text-gray-500">{operation.target}</p>
                    </div>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
                    {label}
                </span>
            </div>

            {changes.length > 0 ? (
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    {changes.map(([key, value]) => (
                        <div key={key} className="rounded-lg bg-gray-50 px-3 py-2">
                            <dt className="text-xs font-medium text-gray-500">{FIELD_LABELS[key] ?? key}</dt>
                            <dd className="mt-0.5 break-words text-gray-800">{formatValue(value)}</dd>
                        </div>
                    ))}
                </dl>
            ) : (
                <p className="mt-4 text-sm text-gray-500">표시할 변경 내용이 없습니다.</p>
            )}
        </article>
    );
}

export default ProposalOperationItem;
