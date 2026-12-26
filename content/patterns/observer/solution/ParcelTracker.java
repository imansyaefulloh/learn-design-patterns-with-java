import java.util.ArrayList;
import java.util.List;

/** Announces changes. Doesn't know who is listening, or why. */
public class ParcelTracker {

    private final List<StatusListener> listeners = new ArrayList<>();
    private final String parcel;
    private String status = "ordered";

    public ParcelTracker(String parcel) {
        this.parcel = parcel;
    }

    public void addListener(StatusListener listener) {
        listeners.add(listener);
    }

    public void removeListener(StatusListener listener) {
        listeners.remove(listener);
    }

    public void updateStatus(String newStatus) {
        if (newStatus.equals(status)) {
            return;
        }
        status = newStatus;

        // A copy, so a listener may remove itself while we go through the list.
        for (StatusListener listener : List.copyOf(listeners)) {
            listener.onStatusChanged(parcel, status);
        }
    }
}
