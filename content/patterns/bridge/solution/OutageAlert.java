public class OutageAlert extends Alert {

    private final String service;

    public OutageAlert(Channel channel, String service) {
        super(channel);
        this.service = service;
    }

    @Override
    protected String title() {
        return "OUTAGE";
    }

    @Override
    protected String body() {
        return service + " is down. Please look now.";
    }
}
