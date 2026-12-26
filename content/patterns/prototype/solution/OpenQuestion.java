public class OpenQuestion extends Question {

    public OpenQuestion(String text) {
        super(text);
    }

    @Override
    public OpenQuestion copy() {
        return new OpenQuestion(getText());
    }

    @Override
    public String describe() {
        return getText() + " (open)";
    }
}
