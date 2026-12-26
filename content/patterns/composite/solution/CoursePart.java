/** Anything a course can contain: a single lesson, or a group of parts. */
public interface CoursePart {

    int minutes();

    void print(String indent);
}
