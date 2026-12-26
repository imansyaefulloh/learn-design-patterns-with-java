public class Main {

    public static void main(String[] args) {
        String text = "That silly train is late again, sorry!";

        Formatter teamRoom = new WithName(new PlainText());
        System.out.println("Team room:   " + teamRoom.format("Benedikt", text));

        Formatter familyRoom = new WithName(new Shorten(new HideRudeWords(new PlainText()), 20));
        System.out.println("Family room: " + familyRoom.format("Benedikt", text));
    }
}
