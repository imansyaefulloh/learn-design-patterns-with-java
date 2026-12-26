import java.util.ArrayList;
import java.util.List;

public class ImportJob {

    private final String format;

    public ImportJob(String format) {
        this.format = format;
    }

    public List<Contact> run(String text) {
        List<Contact> contacts = new ArrayList<>();
        for (String line : text.lines().toList()) {
            Contact contact;
            if (format.equals("csv")) {
                contact = new CsvParser().parse(line);
            } else if (format.equals("pairs")) {
                contact = new PairParser().parse(line);
            } else {
                throw new IllegalStateException("Unknown format: " + format);
            }

            // The part that every import shares.
            if (contact.email().contains("@")) {
                contacts.add(contact);
            } else {
                System.out.println("Skipped " + contact.name() + ": no valid email");
            }
        }
        System.out.println("Contacts imported: " + contacts.size());
        return contacts;
    }
}
