public class Main {

    public static void main(String[] args) {
        RoomSetup home = new RoomSetup("lumo");
        home.addRoom("kitchen");
        home.addRoom("hall");

        RoomSetup office = new RoomSetup("nordhus");
        office.addRoom("meeting room");
    }
}
