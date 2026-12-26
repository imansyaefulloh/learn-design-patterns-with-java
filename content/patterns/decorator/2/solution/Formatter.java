/** Prepares a chat message before it is shown. */
public interface Formatter {

    String format(String sender, String text);
}
