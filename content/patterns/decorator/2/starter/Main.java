public class Main {

    public static void main(String[] args) {
        String text = "That silly train is late again, sorry!";

        MessageFormatter teamRoom = new MessageFormatter(false, false, true);
        System.out.println("Team room:   " + teamRoom.format("Benedikt", text));

        MessageFormatter familyRoom = new MessageFormatter(true, true, true);
        System.out.println("Family room: " + familyRoom.format("Benedikt", text));
    }
}
