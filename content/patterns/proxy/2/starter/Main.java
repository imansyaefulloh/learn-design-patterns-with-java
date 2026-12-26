public class Main {

    public static void main(String[] args) {
        StaffFiles files = new StaffFiles();
        User leo = new User("Leo", false);
        User mara = new User("Mara", true);

        new ProfilePage(files, leo).show("Leo");
        new ProfilePage(files, leo).show("Nina");
        new ProfilePage(files, mara).show("Nina");
        new SearchPage(files, leo).search("Nina");
    }
}
