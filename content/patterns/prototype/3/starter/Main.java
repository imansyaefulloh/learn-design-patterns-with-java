public class Main {

    public static void main(String[] args) {
        LetterDesk desk = new LetterDesk();

        Letter reminder = desk.writeReminder("Mr. Weber");
        reminder.addParagraph("Please call us if you need more time.");
        reminder.print();

        desk.writeReminder("Ms. Okoye").print();
        desk.writeWelcome("Ms. Lind").print();
    }
}
