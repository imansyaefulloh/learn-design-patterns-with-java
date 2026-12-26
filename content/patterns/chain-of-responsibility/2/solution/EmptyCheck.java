public class EmptyCheck implements Check {

    @Override
    public String decide(Comment comment) {
        return comment.text().isBlank() ? "refused, it is empty" : null;
    }
}
