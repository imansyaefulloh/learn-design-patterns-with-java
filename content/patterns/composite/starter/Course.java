import java.util.List;

public record Course(String title, List<Module> modules, List<Lesson> extraLessons) {

    public int minutes() {
        int total = 0;
        for (Module module : modules) {
            for (Lesson lesson : module.lessons()) {
                total += lesson.minutes();
            }
        }
        for (Lesson lesson : extraLessons) {
            total += lesson.minutes();
        }
        return total;
    }

    public void print() {
        System.out.println(title + " (" + minutes() + " min)");
        for (Module module : modules) {
            int moduleMinutes = 0;
            for (Lesson lesson : module.lessons()) {
                moduleMinutes += lesson.minutes();
            }
            System.out.println("  " + module.title() + " (" + moduleMinutes + " min)");
            for (Lesson lesson : module.lessons()) {
                System.out.println("    " + lesson.title() + " (" + lesson.minutes() + " min)");
            }
        }
        for (Lesson lesson : extraLessons) {
            System.out.println("  " + lesson.title() + " (" + lesson.minutes() + " min)");
        }
    }
}
