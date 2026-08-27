import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

function PreparationProgress({ completed, total, percent }) {
    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-xl">
                    🟢 여행 준비도
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
                <div className="flex items-end justify-between gap-4">
                    <p className="font-medium">
                        {completed} / {total} 완료
                    </p>
                    <p className="text-2xl font-bold">
                        {percent}%
                    </p>
                </div>

                <div
                    role="progressbar"
                    aria-label="여행 준비 진행률"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="h-3 overflow-hidden rounded-full bg-gray-200"
                >
                    <div
                        className="h-full rounded-full bg-green-500 transition-[width] duration-300"
                        style={{ width: `${percent}%` }}
                    />
                </div>
            </CardContent>
        </Card>
    );
}

export default PreparationProgress;
