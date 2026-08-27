import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TripCard from "../components/TripCard";
import TripDialog from "../components/TripDialog";
import {
    createTrip,
    getTrips
} from "../services/tripService";

import { Button } from "@/components/ui/button";

function HomePage() {

    const navigate = useNavigate();
    const [trips, setTrips] = useState([]);
    const [tripDialogOpen, setTripDialogOpen] = useState(false);
    const [isTripSaving, setIsTripSaving] = useState(false);
    const [tripCreateError, setTripCreateError] = useState("");

    function closeTripDialog() {
        if (isTripSaving) return;

        setTripDialogOpen(false);
        setTripCreateError("");
    }

    async function handleCreateTrip(form) {
        setIsTripSaving(true);
        setTripCreateError("");

        try {
            const createdTrip = await createTrip(form);

            setTrips((currentTrips) => [
                ...currentTrips,
                createdTrip
            ]);
            setTripDialogOpen(false);
            navigate(`/trip/${createdTrip.id}`);

        } catch (error) {
            console.error(error);
            setTripCreateError(error.message);

        } finally {
            setIsTripSaving(false);
        }
    }

    useEffect(() => {

    async function loadTrips() {

        try {

            const data = await getTrips();

            setTrips(data);

        } catch (error) {

            console.error(error);

        }

    }

    loadTrips();

}, []);

    return (

        <div>

            <h1 className="text-4xl font-bold text-blue-600">
                AI Group Planner
            </h1>

            <Button
                type="button"
                className="my-6"
                onClick={() => {
                    setTripCreateError("");
                    setTripDialogOpen(true);
                }}
            >

                + 여행 만들기

            </Button>

            <hr />

            {trips.map((trip) => (

                <TripCard
                    key={trip.id}
                    trip={trip}
                />

            ))}

            <TripDialog
                open={tripDialogOpen}
                mode="create"
                trip={null}
                isSaving={isTripSaving}
                error={tripCreateError}
                onClose={closeTripDialog}
                onSave={handleCreateTrip}
            />

        </div>

    );

}

export default HomePage;
