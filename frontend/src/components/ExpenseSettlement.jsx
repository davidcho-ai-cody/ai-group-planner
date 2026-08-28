import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/utils/expenseUtils";

function ExpenseSettlement({ settlement }) {
    const visibleTransfers = settlement.transfers.slice(0, 3);
    const hiddenCount = Math.max(
        settlement.transfers.length - visibleTransfers.length,
        0
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl">
                    🧾 정산 요약
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            총 여행비
                        </p>
                        <p className="mt-1 font-bold">
                            {formatMoney(settlement.totalAmount)}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            참여 인원
                        </p>
                        <p className="mt-1 font-bold">
                            {settlement.participantCount}명
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            1인당 부담
                        </p>
                        <p className="mt-1 font-bold">
                            {formatMoney(settlement.perPersonAmount)}
                        </p>
                    </div>
                </div>

                <div>
                    <h3 className="mb-3 font-semibold">
                        💸 송금 대상
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {visibleTransfers.length === 0 ? (
                        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground sm:col-span-2">
                            정산할 송금 내역이 없습니다.
                        </p>
                    ) : (
                        visibleTransfers.map((transfer) => (
                            <div
                                key={`${transfer.from}-${transfer.to}-${transfer.amount}`}
                                className="rounded-xl border bg-white p-4 shadow-sm"
                            >
                                <p className="font-bold">
                                    💸 {transfer.from}
                                </p>
                                <p className="my-2 text-sm text-muted-foreground">
                                    → {transfer.to}
                                </p>
                                <p className="text-lg font-bold text-blue-700">
                                    {formatMoney(transfer.amount)} 송금
                                </p>
                            </div>
                        ))
                    )}

                    </div>

                    {hiddenCount > 0 && (
                        <p className="mt-3 text-sm text-muted-foreground">
                            외 {hiddenCount}건
                        </p>
                    )}
                </div>

                <div className="flex justify-end">
                    <Button type="button" variant="outline" disabled>
                        전체 정산 보기
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

export default ExpenseSettlement;
