/** Turns one line of a file into a contact. */
public interface ContactParser {

    Contact parse(String line);
}
