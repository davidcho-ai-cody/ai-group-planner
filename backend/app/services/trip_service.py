from app.schemas.trip import TripCreate, TripResponse


class TripService:

    def create_trip(self, request: TripCreate) -> TripResponse:

        # 지금은 DB가 없으므로 Mock 데이터 반환
        return TripResponse(
            trip_id=1,
            message="Trip created successfully."
        )


trip_service = TripService()