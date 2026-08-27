export const EXPENSE_CATEGORIES = [
    { value: "FOOD", label: "식비", icon: "🍜" },
    { value: "CAFE", label: "카페", icon: "☕" },
    { value: "TRANSPORT", label: "교통", icon: "🚕" },
    { value: "HOTEL", label: "숙소", icon: "🏨" },
    { value: "FLIGHT", label: "항공", icon: "✈" },
    { value: "SHOPPING", label: "쇼핑", icon: "🛍" },
    { value: "TOUR", label: "관광", icon: "📸" },
    { value: "ACTIVITY", label: "활동", icon: "🎟" },
    { value: "ETC", label: "기타", icon: "📌" }
];

export function getExpenseCategory(categoryValue) {
    return EXPENSE_CATEGORIES.find(
        (category) => category.value === categoryValue
    ) || EXPENSE_CATEGORIES.at(-1);
}

export function formatMoney(value) {
    return `${Number(value || 0).toLocaleString("ko-KR")}원`;
}

export function formatExpenseDate(dateValue) {
    if (!dateValue) {
        return "";
    }

    const [, month, day] = dateValue.split("-");

    return `${Number(month)}월 ${Number(day)}일`;
}

export function getDefaultExpenseDate(trip) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayValue = `${yyyy}-${mm}-${dd}`;

    if (
        trip?.start_date &&
        trip?.end_date &&
        todayValue >= trip.start_date &&
        todayValue <= trip.end_date
    ) {
        return todayValue;
    }

    return trip?.start_date || todayValue;
}

export function calculateTripDay(trip, expenseDate) {
    if (!trip?.start_date || !expenseDate) {
        return null;
    }

    const start = new Date(trip.start_date);
    const current = new Date(expenseDate);
    const day = Math.floor(
        (current - start) / (1000 * 60 * 60 * 24)
    ) + 1;

    return day > 0 ? day : null;
}

export function sortExpensesByOrder(expenses) {
    return [...expenses].sort((a, b) => {
        if (a.expense_date !== b.expense_date) {
            return a.expense_date.localeCompare(b.expense_date);
        }

        const orderDifference = a.sort_order - b.sort_order;

        return orderDifference !== 0
            ? orderDifference
            : a.id - b.id;
    });
}

export function groupExpensesByDay(expenses, trip) {
    return sortExpensesByOrder(expenses).reduce((groups, expense) => {
        const day = calculateTripDay(trip, expense.expense_date);
        const groupKey = day ? String(day) : "other";

        if (!groups[groupKey]) {
            groups[groupKey] = [];
        }

        groups[groupKey].push(expense);

        return groups;
    }, {});
}

export function getExpensesForDay(groupedExpenses, day) {
    return sortExpensesByOrder(groupedExpenses[String(day)] || []);
}

export function calculateExpenseSummary(expenses) {
    const totalAmount = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
    );
    const today = new Date();
    const todayValue = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
    const todayAmount = expenses
        .filter((expense) => expense.expense_date === todayValue)
        .reduce(
            (sum, expense) => sum + Number(expense.amount || 0),
            0
        );
    const categoryTotals = expenses.reduce((totals, expense) => {
        totals[expense.category] =
            (totals[expense.category] || 0) + Number(expense.amount || 0);

        return totals;
    }, {});
    const topCategoryEntry = Object.entries(categoryTotals).sort(
        ([, amountA], [, amountB]) => amountB - amountA
    )[0];

    return {
        totalAmount,
        totalCount: expenses.length,
        todayAmount,
        topCategory: topCategoryEntry
            ? {
                category: topCategoryEntry[0],
                amount: topCategoryEntry[1]
            }
            : null
    };
}

export function calculateSettlement(expenses) {
    const totalAmount = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
    );
    const payerTotals = expenses.reduce((totals, expense) => {
        const payer = expense.payer.trim();
        totals[payer] = (totals[payer] || 0) + Number(expense.amount || 0);

        return totals;
    }, {});
    const participants = Object.keys(payerTotals);
    const participantCount = participants.length;
    const perPersonAmount = participantCount > 0
        ? Math.round(totalAmount / participantCount)
        : 0;
    const debtors = participants
        .map((payer) => ({
            payer,
            amount: perPersonAmount - payerTotals[payer]
        }))
        .filter((entry) => entry.amount > 0)
        .sort((a, b) => b.amount - a.amount);
    const creditors = participants
        .map((payer) => ({
            payer,
            amount: payerTotals[payer] - perPersonAmount
        }))
        .filter((entry) => entry.amount > 0)
        .sort((a, b) => b.amount - a.amount);
    const transfers = [];
    let debtorIndex = 0;
    let creditorIndex = 0;

    while (
        debtorIndex < debtors.length &&
        creditorIndex < creditors.length
    ) {
        const debtor = debtors[debtorIndex];
        const creditor = creditors[creditorIndex];
        const amount = Math.min(debtor.amount, creditor.amount);

        if (amount > 0) {
            transfers.push({
                from: debtor.payer,
                to: creditor.payer,
                amount
            });
        }

        debtor.amount -= amount;
        creditor.amount -= amount;

        if (debtor.amount === 0) {
            debtorIndex += 1;
        }

        if (creditor.amount === 0) {
            creditorIndex += 1;
        }
    }

    return {
        totalAmount,
        participantCount,
        perPersonAmount,
        payerTotals,
        transfers
    };
}
