public class Main {

    public static void main(String[] args) {
        RoomSetup home = new RoomSetup(new Lumo());
        home.addRoom("kitchen");
        home.addRoom("hall");

        RoomSetup office = new RoomSetup(new Nordhus());
        office.addRoom("meeting room");
    }
}
