public class Main {

    public static void main(String[] args) {
        new OutageEmail().send("Checkout");
        new OutageText().send("Checkout");
        new ReminderEmail().send("Security training", 3);
        new ReminderText().send("Security training", 3);
    }
}
