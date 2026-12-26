public class SupportScreen implements StatusListener {

    @Override
    public void onStatusChanged(String parcel, String status) {
        System.out.println("Support screen: " + parcel + " -> " + status);
    }
}
