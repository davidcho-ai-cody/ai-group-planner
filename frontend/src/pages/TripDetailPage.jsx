import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { getTrip } from "../services/tripService";

import {

    getSchedules,

    createSchedule,

    updateSchedule,

    deleteSchedule

} from "../services/scheduleService";

import TabMenu from "../components/TabMenu";
import Timeline from "../components/Timeline";
import Packing from "../components/Packing";
import Expense from "../components/Expense";
import AiHistory from "../components/AiHistory";
import ScheduleDialog from "../components/ScheduleDialog";
import ScheduleToolbar from "../components/ScheduleToolbar";
import ConfirmDialog from "../components/ConfirmDialog";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

function TripDetailPage() {

    const { id } = useParams();

    const [trip, setTrip] = useState(null);
    const [schedules, setSchedules] = useState([]);
    const [activeTab, setActiveTab] = useState("schedule");
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedDay, setSelectedDay] = useState(1);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [dialogMode, setDialogMode] = useState("create");

    useEffect(() => {

        async function fetchData() {

            try {

                const [tripData, scheduleData] = await Promise.all([
                    getTrip(id),
                    getSchedules(id)
                ]);

                setTrip(tripData);
                setSchedules(scheduleData);

            } catch (error) {

                console.error(error);

            }

        }

        fetchData();

    }, [id]);

    if (!trip) {

        return <div>Loading...</div>;

    }

    return (

        <div className="max-w-5xl mx-auto p-6">

            {/* 여행 정보 */}

            <Card className="mb-8 shadow-md">

                <CardHeader>

                    <CardTitle className="text-3xl font-bold">

                        ✈ {trip.title}

                    </CardTitle>

                </CardHeader>

                <CardContent>

                    <div className="text-muted-foreground space-y-1">

                        <p>
                            📅 {trip.start_date} ~ {trip.end_date}
                        </p>

                        <p>
                            🤖 AI Planner와 함께 여행을 계획해보세요.
                        </p>

                    </div>

                </CardContent>

            </Card>

            {/* 탭 */}

            <TabMenu
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            {/* 탭 내용 */}

            <div className="mt-6">

                {activeTab === "schedule" && (

                    <>

                        <ScheduleToolbar

                            selectedSchedule={selectedSchedule}

                            onAdd={() => {

                                setDialogMode("create");

                                setSelectedSchedule(null);

                                setSelectedDay(1);

                                setOpenDialog(true);

                            }}

                            onEdit={() => {

                                if (!selectedSchedule) return;

                                setDialogMode("edit");

                                setOpenDialog(true);

                            }}

                            onDelete={() => {

                                setConfirmOpen(true);

                            }}

                            onAi={() => {

                                console.log("AI");

                            }}

                        />

                        <Timeline

                            trip={trip}

                            schedules={schedules}

                            selectedSchedule={selectedSchedule}

                            onSelectSchedule={setSelectedSchedule}

                            onAddSchedule={(day) => {

                                setDialogMode("create");

                                setSelectedSchedule(null);

                                setSelectedDay(Number(day));

                                setOpenDialog(true);

                            }}

                        />

                    </>

                )}

                {activeTab === "packing" && <Packing />}

                {activeTab === "expense" && <Expense />}

                {activeTab === "history" && <AiHistory />}

            </div>

            {/* 뒤로가기 */}

            <div className="mt-10">

                <Link

                    to="/"

                    className="
                        text-blue-600
                        hover:text-blue-800
                        hover:underline
                    "

                >

                    ← 여행 목록으로

                </Link>

            </div>

            {/* 일정 추가 팝업 */}

            <ScheduleDialog

                mode={dialogMode}

                day={selectedDay}

                schedule={selectedSchedule}

                open={openDialog}

                onClose={() => setOpenDialog(false)}

                onSave={async (form) => {

                    try {

                        if (dialogMode === "create") {

                            const daySchedules = schedules.filter(

                                s => s.day_no === selectedDay

                            );

                            const newSchedule = {

                                ...form,

                                trip_id: Number(id),

                                day_no: selectedDay,

                                sort_order: daySchedules.length + 1

                            };

                            await createSchedule(newSchedule);

                        } else {

                            const updateForm = {

                                ...form,

                                trip_id: Number(id),

                                day_no: selectedSchedule.day_no,

                                sort_order: selectedSchedule.sort_order

                            };

                            await updateSchedule(

                                selectedSchedule.id,

                                updateForm

                            );

                        }

                        const updated = await getSchedules(id);

                        setSchedules(updated);

                        setSelectedSchedule(null);

                        setOpenDialog(false);

                    }

                    catch (err) {

                        console.error(err);

                        alert("저장 실패");

                    }

                }}

            />

            <ConfirmDialog

                open={confirmOpen}

                title="일정을 삭제하시겠습니까?"

                description={
                    selectedSchedule
                        ? `"${selectedSchedule.title}" 일정이 삭제됩니다.`
                        : ""
                }

                onCancel={() => {

                    setConfirmOpen(false);

                }}

                onConfirm={async () => {

                    try {

                        await deleteSchedule(
                            selectedSchedule.id
                        );

                        const data =
                            await getSchedules(id);

                        setSchedules(data);

                        setSelectedSchedule(null);

                        setConfirmOpen(false);

                    }

                    catch (error) {

                        console.error(error);

                    }

                }}

            />

        </div>

    );

}

export default TripDetailPage;