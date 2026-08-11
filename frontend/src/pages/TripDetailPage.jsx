import { useEffect, useState } from "react";

import { useParams, Link } from "react-router-dom";
import { getTrip } from "../services/tripService";
import TabMenu from "../components/TabMenu";

import Timeline from "../components/Timeline";
import Packing from "../components/Packing";
import Expense from "../components/Expense";
import AiHistory from "../components/AiHistory";

function TripDetailPage() {

    const { id } = useParams();

    const [trip, setTrip] = useState(null);
    const [activeTab, setActiveTab] = useState("schedule");

    useEffect(() => {

        async function loadTrip() {

            try {

                const data = await getTrip(id);

                setTrip(data);

            } catch (error) {

                console.error(error);

            }

        }

        loadTrip();

    }, [id]);

    if (!trip) {

        return <div>Loading...</div>;

    }

    return (

        <div>

            <h1>{trip.title}</h1>

            <p>{trip.description}</p>

            <p>
                {trip.start_date} ~ {trip.end_date}
            </p>

            <hr />

            <TabMenu
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            {activeTab === "schedule" && <Timeline />}

            {activeTab === "packing" && <Packing />}

            {activeTab === "expense" && <Expense />}

            {activeTab === "history" && <AiHistory />}

            <hr />

            <h2>📅 일정</h2>

            <p>아직 등록된 일정이 없습니다.</p>

            <hr />

            <h2>🎒 준비물</h2>

            <p>아직 등록된 준비물이 없습니다.</p>

            <hr />

            <h2>💰 예산</h2>

            <p>아직 등록된 예산이 없습니다.</p>

            <hr />

            <h2>🤖 AI Planner</h2>

            <p>AI 기능은 다음 Sprint에서 구현 예정입니다.</p>

            <br />

            <Link to="/">
                ← 여행 목록으로
            </Link>

        </div>

    );

}

export default TripDetailPage;