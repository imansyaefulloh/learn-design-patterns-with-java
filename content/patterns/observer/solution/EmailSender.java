public class EmailSender implements StatusListener {

    @Override
    public void onStatusChanged(String parcel, String status) {
        System.out.println("Email: your parcel " + parcel + " is " + status);
    }
}
