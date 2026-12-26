import java.util.ArrayList;
import java.util.List;

class PrintQueue {
    private final List<String> jobs = new ArrayList<>();

    void add(String document) {
        jobs.add(document);
        System.out.println("Job " + jobs.size() + ": " + document);
    }
}

class OfficeScreen {
    private final PrintQueue queue = new PrintQueue();

    void onPrintClicked(String document) {
        queue.add(document);
    }
}

class ReceptionScreen {
    private final PrintQueue queue = new PrintQueue();

    void onGuestArrived(String name) {
        queue.add("Badge for " + name);
    }
}
