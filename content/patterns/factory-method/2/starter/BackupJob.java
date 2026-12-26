import java.util.List;

public class BackupJob {

    private final String target;

    public BackupJob(String target) {
        this.target = target;
    }

    public void run(List<Document> documents) {
        Storage storage;
        if (target.equals("disk")) {
            storage = new DiskStorage(2000);
        } else if (target.equals("cloud")) {
            storage = new CloudStorage("family");
        } else {
            throw new IllegalArgumentException("Unknown target: " + target);
        }

        System.out.println("Backup to " + storage.name());
        int saved = 0;
        for (Document document : documents) {
            if (document.megabytes() > storage.freeMegabytes()) {
                System.out.println("  no room for " + document.name());
                continue;
            }
            storage.save(document);
            saved++;
        }
        System.out.println("  " + saved + " of " + documents.size() + " saved");
    }
}
