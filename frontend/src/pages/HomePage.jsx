import { useEffect, useState } from "react";
import TripCard from "../components/TripCard";
import { getTrips } from "../services/tripService";

function HomePage() {

    const [trips, setTrips] = useState([]);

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

            <button>

                + 여행 만들기

            </button>

            <hr />

            {trips.map((trip) => (

                <TripCard
                    key={trip.id}
                    trip={trip}
                />

            ))}

        </div>

    );

}

export default HomePage;