function TabMenu({
    activeTab,
    onTabChange
}) {

    return (

        <div
            style={{
                display: "flex",
                gap: "10px",
                marginTop: "20px",
                marginBottom: "20px"
            }}
        >

            <button
                onClick={() => onTabChange("schedule")}
                style={{
                    backgroundColor:
                        activeTab === "schedule"
                            ? "#4f46e5"
                            : "#e5e7eb",

                    color:
                        activeTab === "schedule"
                            ? "white"
                            : "black",

                    border: "none",

                    padding: "10px 16px",

                    borderRadius: "8px",

                    cursor: "pointer"
                }}
            >
                📅 일정
            </button>

            <button
                onClick={() => onTabChange("packing")}
                style={{
                    backgroundColor:
                        activeTab === "packing"
                            ? "#4f46e5"
                            : "#e5e7eb",

                    color:
                        activeTab === "packing"
                            ? "white"
                            : "black",

                    border: "none",

                    padding: "10px 16px",

                    borderRadius: "8px",

                    cursor: "pointer"
                }}
            >
                🎒 준비물
            </button>

            <button
                onClick={() => onTabChange("expense")}
                style={{
                    backgroundColor:
                        activeTab === "expense"
                            ? "#4f46e5"
                            : "#e5e7eb",

                    color:
                        activeTab === "expense"
                            ? "white"
                            : "black",

                    border: "none",

                    padding: "10px 16px",

                    borderRadius: "8px",

                    cursor: "pointer"
                }}
            >
                💰 예산
            </button>

            <button
                onClick={() => onTabChange("history")}
                style={{
                    backgroundColor:
                        activeTab === "history"
                            ? "#4f46e5"
                            : "#e5e7eb",

                    color:
                        activeTab === "history"
                            ? "white"
                            : "black",

                    border: "none",

                    padding: "10px 16px",

                    borderRadius: "8px",

                    cursor: "pointer"
                }}
            >
                🤖 AI 이력
            </button>

        </div>

    );

}

export default TabMenu;