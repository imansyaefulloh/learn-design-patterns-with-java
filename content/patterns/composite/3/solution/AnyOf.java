import java.util.List;

public record AnyOf(List<Rule> rules) implements Rule {

    @Override
    public boolean accepts(Apartment apartment) {
        for (Rule rule : rules) {
            if (rule.accepts(apartment)) {
                return true;
            }
        }
        return false;
    }
}
