public class ProfilePage {

    private final Files files;
    private final User user;

    public ProfilePage(Files files, User user) {
        this.files = files;
        this.user = user;
    }

    public void show(String employee) {
        System.out.println(user.name() + " opens the profile of " + employee + ": " + files.read(employee));
    }
}
