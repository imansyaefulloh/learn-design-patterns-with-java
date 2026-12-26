import java.util.List;

/** Asks one check after the other. The first decision counts. */
public class Moderation {

    private final List<Check> checks;

    public Moderation(List<Check> checks) {
        this.checks = List.copyOf(checks);
    }

    public String review(Comment comment) {
        for (Check check : checks) {
            String decision = check.decide(comment);
            if (decision != null) {
                return decision;
            }
        }
        return "published";
    }
}
