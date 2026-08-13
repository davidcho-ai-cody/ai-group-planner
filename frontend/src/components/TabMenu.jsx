import { Button } from "@/components/ui/button";

function TabMenu({
    activeTab,
    onTabChange
}) {

    return (

        <div className="flex gap-3 my-5">

            <Button
                variant={
                    activeTab === "schedule"
                        ? "default"
                        : "outline"
                }
                onClick={() => onTabChange("schedule")}
            >
                📅 일정
            </Button>

            <Button
                variant={
                    activeTab === "packing"
                        ? "default"
                        : "outline"
                }
                onClick={() => onTabChange("packing")}
            >
                🎒 준비물
            </Button>

            <Button
                variant={
                    activeTab === "expense"
                        ? "default"
                        : "outline"
                }
                onClick={() => onTabChange("expense")}
            >
                💰 예산
            </Button>

            <Button
                variant={
                    activeTab === "history"
                        ? "default"
                        : "outline"
                }
                onClick={() => onTabChange("history")}
                
            >
                🤖 AI 이력
            </Button>

        </div>

    );

}

export default TabMenu;