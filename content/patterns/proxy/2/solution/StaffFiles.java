import java.util.Map;

public class StaffFiles implements Files {

    private final Map<String, String> files = Map.of(
            "Leo", "Designer, salary 3900",
            "Nina", "Engineer, salary 4600");

    @Override
    public String read(String employee) {
        return files.getOrDefault(employee, "(no file)");
    }
}
