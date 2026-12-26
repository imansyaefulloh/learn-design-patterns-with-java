import java.util.List;

public class Main {

    public static void main(String[] args) {
        Section basics = new Section("Basics", List.of(
            new Lesson("Holding the camera", 10),
            new Lesson("Focus", 15)));
        Section light = new Section("Light", List.of(new Lesson("Sunlight", 20), new Lesson("Flash", 25)));
        Section course = new Section("Photography", List.of(basics, light, new Lesson("Final project", 60)));

        course.print("");
    }
}
