public class Main {

    public static void main(String[] args) {
        LetterDesk desk = new LetterDesk();
        desk.addTemplate("reminder", reminderTemplate());
        desk.addTemplate("welcome", welcomeTemplate());

        Letter reminder = desk.write("reminder", "Mr. Weber");
        reminder.addParagraph("Please call us if you need more time.");
        reminder.print();

        desk.write("reminder", "Ms. Okoye").print();
        desk.write("welcome", "Ms. Lind").print();
    }

    private static Letter reminderTemplate() {
        Letter letter = new Letter("Reminder");
        letter.addParagraph("We haven't received your payment yet.");
        letter.addParagraph("You can pay by card or bank transfer.");
        return letter;
    }

    private static Letter welcomeTemplate() {
        Letter letter = new Letter("Welcome");
        letter.addParagraph("It's great to have you with us.");
        letter.addParagraph("Your member card arrives next week.");
        return letter;
    }
}
