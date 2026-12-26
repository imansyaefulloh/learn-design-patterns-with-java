public class Main {

    public static void main(String[] args) {
        Channel email = new EmailChannel("team@example.com");
        Channel text = new TextChannel();

        new OutageAlert(email, "Checkout").send();
        new OutageAlert(text, "Checkout").send();
        new ReminderAlert(email, "Security training", 3).send();
        new ReminderAlert(text, "Security training", 3).send();
    }
}
