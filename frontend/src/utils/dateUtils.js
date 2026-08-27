export function formatTripDate(date) {

    const yyyy = date.getFullYear();

    const mm = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const dd = String(
        date.getDate()
    ).padStart(2, "0");

    const weekday = [
        "일",
        "월",
        "화",
        "수",
        "목",
        "금",
        "토"
    ][date.getDay()];

    return `${yyyy}.${mm}.${dd} (${weekday})`;

}

export function calculateTripDays(
    startDate,
    endDate
) {

    const start = new Date(startDate);

    const end = new Date(endDate);

    return (

        Math.floor(

            (end - start) /

            (1000 * 60 * 60 * 24)

        ) + 1

    );

}

export function getTripDate(

    startDate,

    dayIndex

) {

    const date = new Date(startDate);

    date.setDate(

        date.getDate() + dayIndex

    );

    return formatTripDate(date);

}

export function getTripDateInputValue(

    startDate,

    dayNo

) {

    if (!startDate || !dayNo) {
        return "";
    }

    const [year, month, day] = startDate
        .split("-")
        .map(Number);

    const date = new Date(year, month - 1, day);

    date.setDate(

        date.getDate() + Number(dayNo) - 1

    );

    const yyyy = date.getFullYear();

    const mm = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const dd = String(
        date.getDate()
    ).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;

}
