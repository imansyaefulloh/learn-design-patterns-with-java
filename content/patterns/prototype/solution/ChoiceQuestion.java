import java.util.List;

public class ChoiceQuestion extends Question {

    private final List<String> choices;

    public ChoiceQuestion(String text, List<String> choices) {
        super(text);
        // An unmodifiable copy, so several questions can safely share it.
        this.choices = List.copyOf(choices);
    }

    @Override
    public ChoiceQuestion copy() {
        return new ChoiceQuestion(getText(), choices);
    }

    @Override
    public String describe() {
        return getText() + " " + choices;
    }
}
