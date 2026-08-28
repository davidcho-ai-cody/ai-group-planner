import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

function AIProposalButton({ onClick }) {
    return (
        <Button
            type="button"
            variant="outline"
            className="min-h-11 border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100"
            onClick={onClick}
        >
            <Sparkles aria-hidden="true" />
            AI 일정 추천
        </Button>
    );
}

export default AIProposalButton;
