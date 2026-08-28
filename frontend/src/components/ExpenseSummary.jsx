import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import {
    formatMoney,
    getExpenseCategory
} from "@/utils/expenseUtils";

function ExpenseSummary({ summary, perPersonAmount }) {
    const topCategory = summary.topCategory
        ? getExpenseCategory(summary.topCategory.category)
        : null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl">
                    💰 지출 요약
                </CardTitle>
            </CardHeader>

            <CardContent>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                    <div className="col-span-2 rounded-xl bg-blue-50 p-4 lg:col-span-1">
                        <p className="text-sm text-muted-foreground">
                            총 여행비
                        </p>
                        <p className="mt-1 break-words text-2xl font-bold text-blue-700">
                            {formatMoney(summary.totalAmount)}
                        </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-sm text-muted-foreground">
                            오늘 지출
                        </p>
                        <p className="mt-1 break-words text-lg font-bold sm:text-xl">
                            {formatMoney(summary.todayAmount)}
                        </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-sm text-muted-foreground">
                            1인당 예상
                        </p>
                        <p className="mt-1 break-words text-lg font-bold sm:text-xl">
                            {formatMoney(perPersonAmount)}
                        </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-sm text-muted-foreground">
                            지출 건수
                        </p>
                        <p className="mt-1 text-lg font-bold sm:text-xl">
                            {summary.totalCount}건
                        </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-sm text-muted-foreground">
                            최다 카테고리
                        </p>
                        <p className="mt-1 text-lg font-bold">
                            {topCategory
                                ? `${topCategory.icon} ${topCategory.label}`
                                : "-"}
                        </p>
                        {summary.topCategory && (
                            <p className="text-sm text-muted-foreground">
                                {formatMoney(summary.topCategory.amount)}
                            </p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default ExpenseSummary;
