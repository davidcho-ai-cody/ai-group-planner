function TripCard({ trip }) {

    return (

        <div>

            <h2>{trip.title}</h2>

            <p>

                {trip.start_date} ~ {trip.end_date}

            </p>

            <hr />

        </div>

    );

}

export default TripCard;