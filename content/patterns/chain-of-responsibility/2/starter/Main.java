import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Comment> comments = List.of(
                new Comment("Sam", false, "Great article, thank you."),
                new Comment("Zoe", true, "More on www.example.com"),
                new Comment("Max", false, "THIS IS ALL WRONG"),
                new Comment("Eva", true, " "));

        CommentCheck check = new CommentCheck();
        System.out.println("Blog");
        for (Comment comment : comments) {
            System.out.println("  " + comment.author() + ": " + check.review(comment, false));
        }
        System.out.println("Forum");
        for (Comment comment : comments) {
            System.out.println("  " + comment.author() + ": " + check.review(comment, true));
        }
    }
}
