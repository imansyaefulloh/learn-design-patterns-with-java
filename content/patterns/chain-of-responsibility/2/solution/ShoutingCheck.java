public class ShoutingCheck implements Check {

    @Override
    public String decide(Comment comment) {
        boolean shouting = comment.text().equals(comment.text().toUpperCase());
        return shouting ? "refused, please don't shout" : null;
    }
}
