/** Wants to know when the status of a parcel changes. */
public interface StatusListener {

    void onStatusChanged(String parcel, String status);
}
