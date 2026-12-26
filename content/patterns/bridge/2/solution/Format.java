/** Decides how a report looks. Knows nothing about what it says. */
public interface Format {

    void title(String text);

    void row(String label, int value);
}
