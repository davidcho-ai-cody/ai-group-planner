import { Link } from "react-router-dom";

function TripCard({ trip }) {

    return (

        <div>

            <Link to={`/trip/${trip.id}`}>

                <h2>{trip.title}</h2>

            </Link>

            <p>
                {trip.start_date} ~ {trip.end_date}
            </p>

            <hr />

        </div>

    );

}

export default TripCard;