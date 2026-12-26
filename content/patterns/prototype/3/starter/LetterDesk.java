public class LetterDesk {

    public Letter writeReminder(String recipient) {
        Letter letter = new Letter("Reminder");
        letter.setRecipient(recipient);
        letter.addParagraph("We haven't received your payment yet.");
        letter.addParagraph("You can pay by card or bank transfer.");
        return letter;
    }

    public Letter writeWelcome(String recipient) {
        Letter letter = new Letter("Welcome");
        letter.setRecipient(recipient);
        letter.addParagraph("It's great to have you with us.");
        letter.addParagraph("Your member card arrives next week.");
        return letter;
    }
}
