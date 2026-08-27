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

function ExpenseSummary({ summary }) {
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            총 여행비
                        </p>
                        <p className="mt-1 text-2xl font-bold">
                            {formatMoney(summary.totalAmount)}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            총 지출 건수
                        </p>
                        <p className="mt-1 text-2xl font-bold">
                            {summary.totalCount}건
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            오늘 지출
                        </p>
                        <p className="mt-1 text-2xl font-bold">
                            {formatMoney(summary.todayAmount)}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            가장 큰 카테고리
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
