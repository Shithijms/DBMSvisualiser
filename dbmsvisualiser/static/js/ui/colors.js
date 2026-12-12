export function getViolationColor(stage) {
    switch (stage) {
        case "2NF":
            return "#ff4d4d";   // red
        case "3NF":
            return "#ff9933";   // orange
        case "BCNF":
            return "#a64dff";   // purple
        default:
            return "#000000";
    }
}
