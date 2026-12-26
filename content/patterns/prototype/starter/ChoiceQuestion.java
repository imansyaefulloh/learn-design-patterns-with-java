import java.util.List;

public class ChoiceQuestion extends Question {

    private final List<String> choices;

    public ChoiceQuestion(String text, List<String> choices) {
        super(text);
        this.choices = choices;
    }

    @Override
    public String describe() {
        return getText() + " " + choices;
    }
}
