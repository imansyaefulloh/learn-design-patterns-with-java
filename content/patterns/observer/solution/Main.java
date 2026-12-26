public class Main {

    public static void main(String[] args) {
        ParcelTracker tracker = new ParcelTracker("P-17");
        tracker.addListener(new EmailSender());
        tracker.addListener(new SupportScreen());

        tracker.updateStatus("on its way");
        tracker.updateStatus("on its way");
        tracker.updateStatus("delivered");
    }
}
