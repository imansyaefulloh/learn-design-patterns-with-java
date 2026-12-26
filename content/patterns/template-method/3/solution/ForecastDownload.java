public class ForecastDownload extends Download<String> {

    @Override
    protected String attempt(int number) {
        System.out.println("Forecast, attempt " + number);
        // This server is down today, so every attempt fails.
        throw new IllegalStateException("server not found");
    }

    @Override
    protected String fallback() {
        return "no forecast today";
    }
}
