export function reorderItems(items, sourceId, targetId) {
    const reordered = [...items];
    const sourceIndex = reordered.findIndex((item) => item.id === sourceId);
    const targetIndex = reordered.findIndex((item) => item.id === targetId);

    if (
        sourceIndex === -1 ||
        targetIndex === -1 ||
        sourceIndex === targetIndex
    ) {
        return reordered;
    }

    const [movedItem] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, movedItem);

    return reordered;
}

export function renumberSortOrder(items) {
    return items.map((item, index) => ({
        ...item,
        sort_order: index + 1
    }));
}

export function sortBySortOrder(items) {
    return [...items].sort((a, b) => {
        const orderDifference = a.sort_order - b.sort_order;

        return orderDifference !== 0
            ? orderDifference
            : a.id - b.id;
    });
}
