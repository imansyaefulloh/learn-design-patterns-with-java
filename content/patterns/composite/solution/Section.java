import java.util.List;

/** A group of parts. Those can be lessons, or more sections. */
public record Section(String title, List<CoursePart> parts) implements CoursePart {

    @Override
    public int minutes() {
        return parts.stream().mapToInt(CoursePart::minutes).sum();
    }

    @Override
    public void print(String indent) {
        System.out.println(indent + title + " (" + minutes() + " min)");
        for (CoursePart part : parts) {
            part.print(indent + "  ");
        }
    }
}
