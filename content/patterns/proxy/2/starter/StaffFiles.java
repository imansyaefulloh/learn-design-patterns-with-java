import java.util.Map;

public class StaffFiles {

    private final Map<String, String> files = Map.of(
            "Leo", "Designer, salary 3900",
            "Nina", "Engineer, salary 4600");

    public String read(String employee) {
        return files.getOrDefault(employee, "(no file)");
    }
}
