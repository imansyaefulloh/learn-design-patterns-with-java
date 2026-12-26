public class ProfilePage {

    private final StaffFiles files;
    private final User user;

    public ProfilePage(StaffFiles files, User user) {
        this.files = files;
        this.user = user;
    }

    public void show(String employee) {
        String text = "(not allowed)";
        if (user.hr() || user.name().equals(employee)) {
            text = files.read(employee);
        }
        System.out.println(user.name() + " opens the profile of " + employee + ": " + text);
    }
}
