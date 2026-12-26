import java.util.ArrayList;
import java.util.List;

/** Everything that imports have in common. Subclasses choose the parser. */
public abstract class ImportJob {

    /** The factory method. */
    protected abstract ContactParser createParser();

    public List<Contact> run(String text) {
        ContactParser parser = createParser();
        List<Contact> contacts = new ArrayList<>();
        for (String line : text.lines().toList()) {
            Contact contact = parser.parse(line);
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
