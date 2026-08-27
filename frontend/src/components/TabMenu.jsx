import { Button } from "@/components/ui/button";

const tabs = [
    { key: "schedule", label: "🗓 일정" },
    { key: "preparation", label: "🧳 여행 준비" },
    { key: "expense", label: "💰 예산" },
    { key: "history", label: "✨ AI 이력" }
];

function TabMenu({ activeTab, onTabChange }) {
    return (
        <div className="my-5 flex gap-3">
            {tabs.map((tab) => (
                <Button
                    key={tab.key}
                    type="button"
                    variant={activeTab === tab.key ? "default" : "outline"}
                    onClick={() => onTabChange(tab.key)}
                >
                    {tab.label}
                </Button>
            ))}
        </div>
    );
}

export default TabMenu;
