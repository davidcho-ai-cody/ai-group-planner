import { useCallback, useEffect, useState } from "react";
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

    duplicateSchedule,

    updateSchedule,

    deleteSchedule,

    moveScheduleDay,

    saveScheduleOrder

} from "../services/scheduleService";

import {
    createItem as createPreparationItem,
    deleteItem as deletePreparationItem,
    getItems as getPreparationItems,
    saveItemOrder as savePreparationOrder,
    updateChecked as updatePreparationChecked,
    updateItem as updatePreparationItem
} from "../services/preparationService";

import TabMenu from "../components/TabMenu";
import Timeline from "../components/Timeline";
import Expense from "../components/Expense";
import AiHistory from "../components/AiHistory";
import ScheduleDialog from "../components/ScheduleDialog";
import ScheduleMoveDayDialog from "../components/ScheduleMoveDayDialog";
import ScheduleToolbar from "../components/ScheduleToolbar";
import ConfirmDialog from "../components/ConfirmDialog";
import TripDialog from "../components/TripDialog";
import PreparationDialog from "../components/PreparationDialog";
import PreparationProgress from "../components/PreparationProgress";
import PreparationSection from "../components/PreparationSection";
import AIProposalDialog from "../components/AIProposalDialog";

import {
    buildReorderPayload,
    getSchedulesForDay,
    groupSchedulesByDay,
    renumberSortOrder
} from "@/utils/scheduleOrderUtils";
import {
    reorderItems,
    sortBySortOrder
} from "@/utils/orderUtils";
import {
    FUKUOKA_PREPARATION_TEMPLATE,
    getMissingTemplateItems
} from "@/utils/preparationTemplates";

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
    const [scheduleSaveError, setScheduleSaveError] = useState("");
    const [scheduleActionError, setScheduleActionError] = useState("");
    const [scheduleActionProcessing, setScheduleActionProcessing] = useState(false);
    const [moveDayDialogOpen, setMoveDayDialogOpen] = useState(false);
    const [scheduleFocusRequest, setScheduleFocusRequest] = useState(null);
    const [removingScheduleId, setRemovingScheduleId] = useState(null);
    const [isReordering, setIsReordering] = useState(false);
    const [tripDialogOpen, setTripDialogOpen] = useState(false);
    const [isTripSaving, setIsTripSaving] = useState(false);
    const [tripUpdateError, setTripUpdateError] = useState("");
    const [tripDeleteOpen, setTripDeleteOpen] = useState(false);
    const [isTripDeleting, setIsTripDeleting] = useState(false);
    const [tripDeleteError, setTripDeleteError] = useState("");
    const [preparationItems, setPreparationItems] = useState([]);
    const [selectedPreparation, setSelectedPreparation] = useState(null);
    const [preparationDialogOpen, setPreparationDialogOpen] = useState(false);
    const [preparationDialogMode, setPreparationDialogMode] = useState("create");
    const [dialogDefaultType, setDialogDefaultType] = useState("TODO");
    const [preparationSaving, setPreparationSaving] = useState(false);
    const [preparationLoading, setPreparationLoading] = useState(true);
    const [preparationError, setPreparationError] = useState("");
    const [pendingCheckedIds, setPendingCheckedIds] = useState(new Set());
    const [preparationDeleteOpen, setPreparationDeleteOpen] = useState(false);
    const [preparationDeleting, setPreparationDeleting] = useState(false);
    const [preparationReordering, setPreparationReordering] = useState(false);
    const [templateConfirmOpen, setTemplateConfirmOpen] = useState(false);
    const [templateApplying, setTemplateApplying] = useState(false);
    const [templateError, setTemplateError] = useState("");
    const [aiProposalDialogOpen, setAiProposalDialogOpen] = useState(false);

    const refreshPreparationItems = useCallback(async () => {
        const items = await getPreparationItems(id);
        setPreparationItems(items);
    }, [id]);

    function openPreparationCreate(type) {
        setSelectedPreparation(null);
        setPreparationDialogMode("create");
        setDialogDefaultType(type);
        setPreparationError("");
        setPreparationDialogOpen(true);
    }

    function openPreparationEdit(item) {
        setSelectedPreparation(item);
        setPreparationDialogMode("edit");
        setDialogDefaultType(item.type);
        setPreparationError("");
        setPreparationDialogOpen(true);
    }

    function closePreparationDialog() {
        if (preparationSaving) return;

        setPreparationDialogOpen(false);
        setSelectedPreparation(null);
        setPreparationError("");
    }

    async function handlePreparationSave(form) {
        if (preparationSaving) return;

        setPreparationSaving(true);
        setPreparationError("");

        try {
            if (preparationDialogMode === "create") {
                await createPreparationItem(id, form);
            } else {
                await updatePreparationItem(selectedPreparation.id, form);
            }

            await refreshPreparationItems();
            setPreparationDialogOpen(false);
            setSelectedPreparation(null);
        } catch (error) {
            console.error(error);
            setPreparationError(error.message);
        } finally {
            setPreparationSaving(false);
        }
    }

    async function handlePreparationChecked(item, checked) {
        if (pendingCheckedIds.has(item.id)) return;

        setPendingCheckedIds((currentIds) => {
            const nextIds = new Set(currentIds);
            nextIds.add(item.id);
            return nextIds;
        });
        setPreparationError("");

        try {
            await updatePreparationChecked(item.id, checked);
            await refreshPreparationItems();
        } catch (error) {
            console.error(error);
            setPreparationError(error.message);
        } finally {
            setPendingCheckedIds((currentIds) => {
                const nextIds = new Set(currentIds);
                nextIds.delete(item.id);
                return nextIds;
            });
        }
    }

    function openPreparationDelete(item) {
        setSelectedPreparation(item);
        setPreparationError("");
        setPreparationDeleteOpen(true);
    }

    async function handlePreparationDelete() {
        if (preparationDeleting || !selectedPreparation) return;

        setPreparationDeleting(true);
        setPreparationError("");

        try {
            await deletePreparationItem(selectedPreparation.id);
            await refreshPreparationItems();
            setPreparationDeleteOpen(false);
            setSelectedPreparation(null);
        } catch (error) {
            console.error(error);
            setPreparationError(error.message);
        } finally {
            setPreparationDeleting(false);
        }
    }

    async function handlePreparationReorder(type, sourceId, targetId) {
        if (preparationReordering) return;

        const typeItems = sortBySortOrder(
            preparationItems.filter((item) => item.type === type)
        );
        const reorderedItems = renumberSortOrder(
            reorderItems(typeItems, sourceId, targetId)
        );
        const previousOrderById = new Map(
            typeItems.map((item) => [item.id, item.sort_order])
        );
        const reorderedById = new Map(
            reorderedItems.map((item) => [item.id, item.sort_order])
        );

        setPreparationItems((currentItems) =>
            currentItems.map((item) =>
                reorderedById.has(item.id)
                    ? {
                        ...item,
                        sort_order: reorderedById.get(item.id)
                    }
                    : item
            )
        );
        setPreparationReordering(true);
        setPreparationError("");

        try {
            const savedItems = await savePreparationOrder(id, {
                type,
                item_ids: reorderedItems.map((item) => item.id)
            });
            const savedOrderById = new Map(
                savedItems.map((item) => [item.id, item.sort_order])
            );

            setPreparationItems((currentItems) =>
                currentItems.map((item) =>
                    savedOrderById.has(item.id)
                        ? {
                            ...item,
                            sort_order: savedOrderById.get(item.id)
                        }
                        : item
                )
            );
        } catch (error) {
            setPreparationItems((currentItems) =>
                currentItems.map((item) =>
                    previousOrderById.has(item.id)
                        ? {
                            ...item,
                            sort_order: previousOrderById.get(item.id)
                        }
                        : item
                )
            );
            console.error(error);
            setPreparationError(error.message);
        } finally {
            setPreparationReordering(false);
        }
    }

    async function handleTemplateApply() {
        if (templateApplying) return;

        const missingItems = getMissingTemplateItems(
            FUKUOKA_PREPARATION_TEMPLATE,
            preparationItems
        );

        if (missingItems.length === 0) {
            setTemplateConfirmOpen(false);
            return;
        }

        setTemplateApplying(true);
        setTemplateError("");

        try {
            const results = await Promise.allSettled(
                missingItems.map((item) => createPreparationItem(id, item))
            );

            await refreshPreparationItems();

            const failedCount = results.filter(
                (result) => result.status === "rejected"
            ).length;

            if (failedCount > 0) {
                setTemplateError(
                    `${failedCount}개 항목을 추가하지 못했습니다. 다시 시도해 주세요.`
                );
                return;
            }

            setTemplateConfirmOpen(false);
        } catch (error) {
            console.error(error);
            setTemplateError(error.message);
        } finally {
            setTemplateApplying(false);
        }
    }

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

            reorderItems(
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

    function openScheduleEdit(schedule) {
        setSelectedSchedule(schedule);
        setDialogMode("edit");
        setScheduleSaveError("");
        setOpenDialog(true);
    }

    function openScheduleDelete(schedule) {
        setSelectedSchedule(schedule);
        setScheduleActionError("");
        setConfirmOpen(true);
    }

    async function handleScheduleDuplicate(schedule) {
        if (scheduleActionProcessing) return;

        setScheduleActionProcessing(true);
        setScheduleActionError("");

        try {
            const duplicated = await duplicateSchedule(schedule.id);
            const updated = await getSchedules(id);

            setSchedules(updated);
            setSelectedSchedule(
                updated.find((item) => item.id === duplicated.id) || duplicated
            );
            setSelectedDay(duplicated.day_no);
            setDialogMode("edit");
            setScheduleSaveError("");
            setOpenDialog(true);
        } catch (error) {
            console.error(error);
            setScheduleActionError(error.message);
        } finally {
            setScheduleActionProcessing(false);
        }
    }

    function openScheduleMove(schedule) {
        setSelectedSchedule(schedule);
        setScheduleActionError("");
        setMoveDayDialogOpen(true);
    }

    async function handleScheduleMove(day) {
        if (scheduleActionProcessing || !selectedSchedule) return;

        setScheduleActionProcessing(true);
        setScheduleActionError("");

        try {
            const moved = await moveScheduleDay(selectedSchedule.id, day);
            const updated = await getSchedules(id);

            setSchedules(updated);
            setSelectedSchedule(
                updated.find((item) => item.id === moved.id) || moved
            );
            setScheduleFocusRequest({
                scheduleId: moved.id,
                requestedAt: Date.now()
            });
            setMoveDayDialogOpen(false);
        } catch (error) {
            console.error(error);
            setScheduleActionError(error.message);
        } finally {
            setScheduleActionProcessing(false);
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

        async function fetchPreparationData() {
            setPreparationLoading(true);
            setPreparationError("");

            try {
                await refreshPreparationItems();
            } catch (error) {
                console.error(error);
                setPreparationError(error.message);
            } finally {
                setPreparationLoading(false);
            }
        }

        fetchPreparationData();

    }, [id, refreshPreparationItems]);

    const preparationTotal = preparationItems.length;
    const preparationCompleted = preparationItems.filter(
        (item) => item.checked === true
    ).length;
    const preparationPercent = preparationTotal === 0
        ? 0
        : Math.round(
            (preparationCompleted / preparationTotal) * 100
        );
    const todoPreparationItems = sortBySortOrder(
        preparationItems.filter((item) => item.type === "TODO")
    );
    const packingPreparationItems = sortBySortOrder(
        preparationItems.filter((item) => item.type === "PACKING")
    );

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

                        {scheduleActionError && !moveDayDialogOpen && !confirmOpen && (
                            <div
                                role="alert"
                                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                            >
                                {scheduleActionError}
                            </div>
                        )}

                        <ScheduleToolbar

                            selectedSchedule={selectedSchedule}

                            onAdd={() => {

                                setDialogMode("create");

                                setSelectedSchedule(null);

                                setScheduleSaveError("");

                                setSelectedDay(1);

                                setOpenDialog(true);

                            }}

                            onEdit={() => {

                                if (!selectedSchedule) return;

                                openScheduleEdit(selectedSchedule);

                            }}

                            onDelete={() => {

                                if (!selectedSchedule) return;

                                openScheduleDelete(selectedSchedule);

                            }}

                            onAi={() => setAiProposalDialogOpen(true)}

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

                                setScheduleSaveError("");

                                setSelectedDay(Number(day));

                                setOpenDialog(true);

                            }}

                            onEditSchedule={openScheduleEdit}

                            onDeleteSchedule={openScheduleDelete}

                            onDuplicateSchedule={handleScheduleDuplicate}

                            onMoveSchedule={openScheduleMove}

                            actionDisabled={scheduleActionProcessing}

                            focusRequest={scheduleFocusRequest}

                            removingScheduleId={removingScheduleId}

                        />

                    </>

                )}

                {activeTab === "preparation" && (
                    <div className="space-y-6">
                        {preparationError &&
                            !preparationDialogOpen &&
                            !preparationDeleteOpen && (
                                <div
                                    role="alert"
                                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                                >
                                    {preparationError}
                                </div>
                            )}

                        <div className="flex justify-end">
                            <Button
                                type="button"
                                disabled={preparationLoading}
                                onClick={() => {
                                    setTemplateError("");
                                    setTemplateConfirmOpen(true);
                                }}
                            >
                                기본 준비물 추가
                            </Button>
                        </div>

                        <PreparationProgress
                            completed={preparationCompleted}
                            total={preparationTotal}
                            percent={preparationPercent}
                        />

                        <PreparationSection
                            type="TODO"
                            title="해야 할 일"
                            icon="📋"
                            items={todoPreparationItems}
                            isLoading={preparationLoading}
                            pendingItemIds={pendingCheckedIds}
                            reorderDisabled={preparationReordering}
                            onAdd={openPreparationCreate}
                            onToggle={handlePreparationChecked}
                            onEdit={openPreparationEdit}
                            onDelete={openPreparationDelete}
                            onReorder={handlePreparationReorder}
                        />

                        <PreparationSection
                            type="PACKING"
                            title="준비물"
                            icon="🎒"
                            items={packingPreparationItems}
                            isLoading={preparationLoading}
                            pendingItemIds={pendingCheckedIds}
                            reorderDisabled={preparationReordering}
                            onAdd={openPreparationCreate}
                            onToggle={handlePreparationChecked}
                            onEdit={openPreparationEdit}
                            onDelete={openPreparationDelete}
                            onReorder={handlePreparationReorder}
                        />
                    </div>
                )}

                {activeTab === "expense" && <Expense trip={trip} />}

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

            <AIProposalDialog
                open={aiProposalDialogOpen}
                tripId={id}
                onClose={() => setAiProposalDialogOpen(false)}
            />

            <ScheduleDialog

                mode={dialogMode}

                day={selectedDay}

                tripStartDate={trip.start_date}

                schedule={selectedSchedule}

                error={scheduleSaveError}

                open={openDialog}

                onClose={() => {

                    setScheduleSaveError("");

                    setOpenDialog(false);

                }}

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

                        setScheduleSaveError("");

                        setOpenDialog(false);

                    }

                    catch (err) {

                        console.error(err);

                        setScheduleSaveError(err.message);

                    }

                }}

            />

            <ScheduleMoveDayDialog
                open={moveDayDialogOpen}
                trip={trip}
                schedule={selectedSchedule}
                isMoving={scheduleActionProcessing}
                error={scheduleActionError}
                onClose={() => {
                    if (scheduleActionProcessing) return;

                    setMoveDayDialogOpen(false);
                    setScheduleActionError("");
                }}
                onMove={handleScheduleMove}
            />

            <ConfirmDialog

                open={confirmOpen}

                title="일정을 삭제하시겠습니까?"

                description={
                    selectedSchedule
                        ? `"${selectedSchedule.title}" 일정이 삭제됩니다.`
                        : ""
                }

                isProcessing={scheduleActionProcessing}

                error={scheduleActionError}

                onCancel={() => {

                    if (scheduleActionProcessing) return;

                    setConfirmOpen(false);

                    setScheduleActionError("");

                }}

                onConfirm={async () => {

                    if (scheduleActionProcessing || !selectedSchedule) return;

                    setScheduleActionProcessing(true);

                    setScheduleActionError("");

                    try {

                        setRemovingScheduleId(selectedSchedule.id);

                        await new Promise((resolve) => {
                            window.setTimeout(resolve, 160);
                        });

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

                        setScheduleActionError(error.message);

                    } finally {

                        setRemovingScheduleId(null);

                        setScheduleActionProcessing(false);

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

            <PreparationDialog
                open={preparationDialogOpen}
                mode={preparationDialogMode}
                item={selectedPreparation}
                defaultType={dialogDefaultType}
                isSaving={preparationSaving}
                error={preparationError}
                onClose={closePreparationDialog}
                onSave={handlePreparationSave}
            />

            <ConfirmDialog
                open={preparationDeleteOpen}
                title="준비 항목을 삭제하시겠습니까?"
                description={
                    selectedPreparation
                        ? `"${selectedPreparation.title}" 항목을 삭제합니다.`
                        : ""
                }
                confirmLabel="삭제"
                isProcessing={preparationDeleting}
                error={preparationError}
                onCancel={() => {
                    if (preparationDeleting) return;

                    setPreparationDeleteOpen(false);
                    setSelectedPreparation(null);
                    setPreparationError("");
                }}
                onConfirm={handlePreparationDelete}
            />

            <ConfirmDialog
                open={templateConfirmOpen}
                title="기본 준비 항목을 추가하시겠습니까?"
                description="후쿠오카 여행용 해야 할 일과 준비물 중 아직 등록되지 않은 항목만 추가합니다."
                confirmLabel="추가"
                confirmVariant="default"
                processingLabel="추가 중..."
                isProcessing={templateApplying}
                error={templateError}
                onCancel={() => {
                    if (templateApplying) return;

                    setTemplateConfirmOpen(false);
                    setTemplateError("");
                }}
                onConfirm={handleTemplateApply}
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
