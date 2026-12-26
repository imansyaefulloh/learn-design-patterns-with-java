public class ForecastDownload {

    public String run() {
        for (int number = 0; number <= 3; number++) {
            try {
                System.out.println("Forecast, attempt " + (number + 1));
                // This server is down today, so every attempt fails.
                throw new IllegalStateException("server not found");
            } catch (IllegalStateException problem) {
                System.out.println("  failed: " + problem.getMessage());
            }
        }
        return "no forecast today";
    }
}
