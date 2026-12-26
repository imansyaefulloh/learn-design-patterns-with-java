import java.util.List;

public class Main {

    public static void main(String[] args) {
        Module basics = new Module("Basics", List.of(
            new Lesson("Holding the camera", 10),
            new Lesson("Focus", 15)));
        Module light = new Module("Light", List.of(new Lesson("Sunlight", 20), new Lesson("Flash", 25)));
        Course course = new Course("Photography", List.of(basics, light),
            List.of(new Lesson("Final project", 60)));

        course.print();
    }
}
