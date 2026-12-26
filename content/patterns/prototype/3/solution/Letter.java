import java.util.ArrayList;
import java.util.List;

public class Letter {

    private final String subject;
    private final List<String> paragraphs = new ArrayList<>();
    private String recipient = "";

    public Letter(String subject) {
        this.subject = subject;
    }

    /** The copy gets its own list, so changing one letter never changes another. */
    public Letter copy() {
        Letter copy = new Letter(subject);
        copy.recipient = recipient;
        copy.paragraphs.addAll(paragraphs);
        return copy;
    }

    public void setRecipient(String recipient) {
        this.recipient = recipient;
    }

    public void addParagraph(String text) {
        paragraphs.add(text);
    }

    public void print() {
        System.out.println("[" + subject + "] Dear " + recipient + ",");
        for (String paragraph : paragraphs) {
            System.out.println("  " + paragraph);
        }
    }
}
