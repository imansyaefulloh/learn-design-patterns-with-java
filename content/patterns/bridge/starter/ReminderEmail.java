public class ReminderEmail {

    public void send(String task, int daysLeft) {
        System.out.println("To: team@example.com");
        System.out.println("Subject: Reminder");
        System.out.println(task + " is due. Days left: " + daysLeft);
    }
}
