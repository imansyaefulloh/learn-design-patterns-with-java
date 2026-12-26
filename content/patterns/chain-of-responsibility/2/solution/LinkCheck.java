public class LinkCheck implements Check {

    @Override
    public String decide(Comment comment) {
        boolean suspicious = comment.newUser() && comment.text().contains("www.");
        return suspicious ? "waiting for a moderator" : null;
    }
}
