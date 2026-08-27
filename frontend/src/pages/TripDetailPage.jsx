import { useEffect, useState } from "react";
import {
    Link,
    useNavigate,
    useParams
} from "react-router-dom";

import {
    deleteTrip,
    getTrip,
    updateTrip
} from "../services/tripService";

import {

    getSchedules,

    createSchedule,

    updateSchedule,

    deleteSchedule,

    saveScheduleOrder

} from "../services/scheduleService";

import TabMenu from "../components/TabMenu";
import Timeline from "../components/Timeline";
import Packing from "../components/Packing";
import Expense from "../components/Expense";
import AiHistory from "../components/AiHistory";
import ScheduleDialog from "../components/ScheduleDialog";
import ScheduleToolbar from "../components/ScheduleToolbar";
import ConfirmDialog from "../components/ConfirmDialog";
import TripDialog from "../components/TripDialog";

import {
    buildReorderPayload,
    getSchedulesForDay,
    groupSchedulesByDay,
    renumberSortOrder,
    reorderSchedules
} from "@/utils/scheduleOrderUtils";

import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function TripDetailPage() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [trip, setTrip] = useState(null);
    const [schedules, setSchedules] = useState([]);
    const [activeTab, setActiveTab] = useState("schedule");
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedDay, setSelectedDay] = useState(1);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [dialogMode, setDialogMode] = useState("create");
    const [isReordering, setIsReordering] = useState(false);
    const [tripDialogOpen, setTripDialogOpen] = useState(false);
    const [isTripSaving, setIsTripSaving] = useState(false);
    const [tripUpdateError, setTripUpdateError] = useState("");
    const [tripDeleteOpen, setTripDeleteOpen] = useState(false);
    const [isTripDeleting, setIsTripDeleting] = useState(false);
    const [tripDeleteError, setTripDeleteError] = useState("");

    async function handleTripDelete() {
        if (isTripDeleting) return;

        setIsTripDeleting(true);
        setTripDeleteError("");

        try {
            await deleteTrip(id);
            navigate("/", { replace: true });

        } catch (error) {
            console.error(error);
            setTripDeleteError(error.message);

        } finally {
            setIsTripDeleting(false);
        }
    }

    function closeTripDialog() {
        if (isTripSaving) return;

        setTripDialogOpen(false);
        setTripUpdateError("");
    }

    async function handleTripUpdate(form) {
        setIsTripSaving(true);
        setTripUpdateError("");

        try {
            const updatedTrip = await updateTrip(id, form);

            setTrip(updatedTrip);
            setTripDialogOpen(false);

        } catch (error) {
            console.error(error);
            setTripUpdateError(error.message);

        } finally {
            setIsTripSaving(false);
        }
    }

    async function handleScheduleReorder(day, sourceId, targetId) {

        if (isReordering) return;

        const grouped = groupSchedulesByDay(schedules);
        const daySchedules = getSchedulesForDay(grouped, day);
        const reordered = renumberSortOrder(

            reorderSchedules(
                daySchedules,
                sourceId,
                targetId
            )

        );
        const previousOrderById = new Map(

            daySchedules.map((schedule) => [
                schedule.id,
                schedule.sort_order
            ])

        );
        const reorderedById = new Map(

            reordered.map((schedule) => [schedule.id, schedule])

        );
        const optimisticSchedules = schedules.map((schedule) =>

            schedule.day_no === day
                ? reorderedById.get(schedule.id)
                : schedule

        );
        const payload = buildReorderPayload(day, reordered);

        setSchedules(optimisticSchedules);
        setIsReordering(true);

        try {
            const savedSchedules = await saveScheduleOrder(id, payload);
            const savedOrderById = new Map(

                savedSchedules.map((schedule) => [
                    schedule.id,
                    schedule.sort_order
                ])

            );

            setSchedules((currentSchedules) =>

                currentSchedules.map((schedule) =>

                    savedOrderById.has(schedule.id)
                        ? {
                            ...schedule,
                            sort_order: savedOrderById.get(schedule.id)
                        }
                        : schedule

                )

            );

        } catch (error) {
            setSchedules((currentSchedules) =>

                currentSchedules.map((schedule) =>

                    previousOrderById.has(schedule.id)
                        ? {
                            ...schedule,
                            sort_order: previousOrderById.get(schedule.id)
                        }
                        : schedule

                )

            );

            console.error(error);
            alert("일정 순서를 저장하지 못했습니다.");

        } finally {
            setIsReordering(false);
        }

    }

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

                    <CardAction>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setTripUpdateError("");
                                    setTripDialogOpen(true);
                                }}
                            >
                                여행 수정
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => {
                                    setTripDeleteError("");
                                    setTripDeleteOpen(true);
                                }}
                            >
                                여행 삭제
                            </Button>
                        </div>
                    </CardAction>

                </CardHeader>

                <CardContent>

                    <div className="text-muted-foreground space-y-1">

                        <p>
                            📅 {trip.start_date} ~ {trip.end_date}
                        </p>

                        {trip.description && (
                            <p>{trip.description}</p>
                        )}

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

                            onReorderSchedule={handleScheduleReorder}

                            reorderDisabled={isReordering}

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

            <TripDialog
                open={tripDialogOpen}
                trip={trip}
                isSaving={isTripSaving}
                error={tripUpdateError}
                onClose={closeTripDialog}
                onSave={handleTripUpdate}
            />

            <ConfirmDialog
                open={tripDeleteOpen}
                title="여행을 삭제하시겠습니까?"
                description={
                    `"${trip.title}"과 등록된 일정 ${schedules.length}개가 모두 삭제됩니다. 이 작업은 되돌릴 수 없습니다.`
                }
                confirmLabel="여행 삭제"
                isProcessing={isTripDeleting}
                error={tripDeleteError}
                onCancel={() => {
                    if (isTripDeleting) return;

                    setTripDeleteOpen(false);
                    setTripDeleteError("");
                }}
                onConfirm={handleTripDelete}
            />

        </div>

    );

}

export default TripDetailPage;
