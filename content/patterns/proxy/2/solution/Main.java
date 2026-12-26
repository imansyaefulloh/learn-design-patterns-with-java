public class Main {

    public static void main(String[] args) {
        StaffFiles files = new StaffFiles();
        User leo = new User("Leo", false);
        User mara = new User("Mara", true);
        Files forLeo = new GuardedFiles(files, leo);
        Files forMara = new GuardedFiles(files, mara);

        new ProfilePage(forLeo, leo).show("Leo");
        new ProfilePage(forLeo, leo).show("Nina");
        new ProfilePage(forMara, mara).show("Nina");
        new SearchPage(forLeo, leo).search("Nina");
    }
}
