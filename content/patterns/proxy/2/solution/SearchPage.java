public class SearchPage {

    private final Files files;
    private final User user;

    public SearchPage(Files files, User user) {
        this.files = files;
        this.user = user;
    }

    public void search(String employee) {
        System.out.println(user.name() + " searches for " + employee + ": " + files.read(employee));
    }
}
