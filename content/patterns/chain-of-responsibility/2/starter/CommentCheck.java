public class CommentCheck {

    public String review(Comment comment, boolean forum) {
        if (comment.text().isBlank()) {
            return "refused, it is empty";
        } else {
            if (!forum && comment.newUser() && comment.text().contains("www.")) {
                return "waiting for a moderator";
            } else {
                if (comment.text().equals(comment.text().toUpperCase())) {
                    return "refused, please don't shout";
                }
            }
        }
        return "published";
    }
}
