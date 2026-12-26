public class OpenQuestion extends Question {

    public OpenQuestion(String text) {
        super(text);
    }

    @Override
    public String describe() {
        return getText() + " (open)";
    }
}
