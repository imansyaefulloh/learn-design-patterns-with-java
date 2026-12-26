public class ReminderAlert extends Alert {

    private final String task;
    private final int daysLeft;

    public ReminderAlert(Channel channel, String task, int daysLeft) {
        super(channel);
        this.task = task;
        this.daysLeft = daysLeft;
    }

    @Override
    protected String title() {
        return "Reminder";
    }

    @Override
    protected String body() {
        return task + " is due. Days left: " + daysLeft;
    }
}
