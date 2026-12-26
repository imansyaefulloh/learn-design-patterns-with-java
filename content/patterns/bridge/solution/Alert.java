/** A reason to contact someone. Knows nothing about how the message travels. */
public abstract class Alert {

    private final Channel channel;

    protected Alert(Channel channel) {
        this.channel = channel;
    }

    protected abstract String title();

    protected abstract String body();

    public void send() {
        channel.deliver(title(), body());
    }
}
