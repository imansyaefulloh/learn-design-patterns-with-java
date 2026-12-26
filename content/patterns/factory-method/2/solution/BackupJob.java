import java.util.List;

/** Knows how a backup works, but not where it goes. */
public abstract class BackupJob {

    /** The factory method: each kind of backup opens its own storage. */
    protected abstract Storage openStorage();

    public void run(List<Document> documents) {
        Storage storage = openStorage();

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
