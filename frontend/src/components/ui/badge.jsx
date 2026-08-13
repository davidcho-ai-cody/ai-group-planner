export function Badge({
    children,
    className = "",
    variant = "default"
}) {

    let style =
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ";

    if (variant === "outline") {

        style += "border border-gray-300 text-gray-700";

    } else if (variant === "secondary") {

        style += "bg-gray-100 text-gray-700";

    } else {

        style += "bg-blue-600 text-white";

    }

    return (

        <span className={`${style} ${className}`}>

            {children}

        </span>

    );

}