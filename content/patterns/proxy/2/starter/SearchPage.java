public class SearchPage {

    private final StaffFiles files;
    private final User user;

    public SearchPage(StaffFiles files, User user) {
        this.files = files;
        this.user = user;
    }

    public void search(String employee) {
        System.out.println(user.name() + " searches for " + employee + ": " + files.read(employee));
    }
}
