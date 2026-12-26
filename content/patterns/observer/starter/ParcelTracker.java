public class ParcelTracker {

    private final EmailSender emailSender = new EmailSender();
    private final SupportScreen supportScreen = new SupportScreen();

    private final String parcel;
    private String status = "ordered";

    public ParcelTracker(String parcel) {
        this.parcel = parcel;
    }

    public void updateStatus(String newStatus) {
        if (newStatus.equals(status)) {
            return;
        }
        status = newStatus;

        // Everyone who wants to know has to be listed here.
        emailSender.sendUpdate(parcel, status);
        supportScreen.refresh(parcel, status);
    }
}
