/** Lets a user read only what they are allowed to see. */
public class GuardedFiles implements Files {

    private final Files files;
    private final User user;

    public GuardedFiles(Files files, User user) {
        this.files = files;
        this.user = user;
    }

    @Override
    public String read(String employee) {
        if (user.hr() || user.name().equals(employee)) {
            return files.read(employee);
        }
        return "(not allowed)";
    }
}
