import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Document> documents = List.of(
                new Document("taxes.pdf", 4),
                new Document("holiday.mp4", 900),
                new Document("letters.zip", 60));

        new BackupJob("disk").run(documents);
        new BackupJob("cloud").run(documents);
    }
}
