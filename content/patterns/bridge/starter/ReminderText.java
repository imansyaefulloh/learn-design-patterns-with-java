public class ReminderText {

    public void send(String task, int daysLeft) {
        String text = "Reminder: " + task + " is due. Days left: " + daysLeft;
        System.out.println("SMS (" + text.length() + " characters): " + text);
    }
}
