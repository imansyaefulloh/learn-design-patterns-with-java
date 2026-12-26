public interface Check {

    /** Returns a decision, or null to leave it to the next check. */
    String decide(Comment comment);
}
