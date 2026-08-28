import ProposalOperationItem from "./ProposalOperationItem";

function AIProposalPreview({ proposal }) {
    if (!proposal) {
        return (
            <div className="rounded-xl border border-dashed border-gray-300 px-5 py-8 text-center">
                <p className="font-medium text-gray-700">아직 생성된 제안이 없습니다.</p>
                <p className="mt-1 text-sm text-gray-500">원하는 일정 변경이나 추천을 자연어로 입력해 주세요.</p>
            </div>
        );
    }

    const operations = Array.isArray(proposal.operations) ? proposal.operations : [];

    return (
        <section aria-label="AI 일정 제안 미리보기" className="space-y-4">
            <div className="rounded-xl border border-violet-200 bg-violet-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">Proposal Summary</p>
                <p className="mt-1 font-medium text-violet-950">{proposal.summary}</p>
            </div>

            {operations.length > 0 ? (
                <div className="space-y-3">
                    {operations.map((operation, index) => (
                        <ProposalOperationItem
                            key={`${operation.operation_type}-${operation.target}-${index}`}
                            operation={operation}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-gray-300 p-5 text-center text-sm text-gray-500">
                    제안된 작업이 없습니다.
                </div>
            )}
        </section>
    );
}

export default AIProposalPreview;
