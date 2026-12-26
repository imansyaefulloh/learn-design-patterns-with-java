import java.util.HashMap;
import java.util.Map;

/** Keeps the templates, and only ever hands out copies. */
public class LetterDesk {

    private final Map<String, Letter> templates = new HashMap<>();

    public void addTemplate(String name, Letter template) {
        templates.put(name, template.copy());
    }

    public Letter write(String template, String recipient) {
        Letter letter = templates.get(template).copy();
        letter.setRecipient(recipient);
        return letter;
    }
}
