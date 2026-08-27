export const FUKUOKA_PREPARATION_TEMPLATE = [
    { type: "TODO", title: "Visit Japan 등록", description: null },
    { type: "TODO", title: "eSIM 신청", description: null },
    { type: "TODO", title: "환전", description: null },
    { type: "TODO", title: "여권 유효기간 확인", description: null },
    { type: "TODO", title: "호텔 예약 확인", description: null },
    { type: "PACKING", title: "여권", description: null },
    { type: "PACKING", title: "충전기", description: null },
    { type: "PACKING", title: "보조배터리", description: null },
    { type: "PACKING", title: "세면도구", description: null },
    { type: "PACKING", title: "상비약", description: null },
    { type: "PACKING", title: "옷", description: null }
];

export function getMissingTemplateItems(templateItems, existingItems) {
    const existingTitles = new Set(
        existingItems.map((item) => item.title.trim())
    );

    return templateItems.filter(
        (item) => !existingTitles.has(item.title.trim())
    );
}
