class ParkingMeter {

    int feeInCents(String kind, int minutes) {
        if (kind.equals("hourly")) {
            int startedHours = (minutes + 59) / 60;
            return startedHours * 250;
        } else if (kind.equals("evening")) {
            return 400;
        } else if (kind.equals("resident")) {
            return minutes <= 120 ? 0 : (minutes - 120) * 2;
        }
        throw new IllegalArgumentException("Unknown fee: " + kind);
    }
}
