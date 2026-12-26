import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Comment> comments = List.of(
                new Comment("Sam", false, "Great article, thank you."),
                new Comment("Zoe", true, "More on www.example.com"),
                new Comment("Max", false, "THIS IS ALL WRONG"),
                new Comment("Eva", true, " "));

        Moderation blog = new Moderation(List.of(new EmptyCheck(), new LinkCheck(), new ShoutingCheck()));
        Moderation forum = new Moderation(List.of(new EmptyCheck(), new ShoutingCheck()));

        System.out.println("Blog");
        for (Comment comment : comments) {
            System.out.println("  " + comment.author() + ": " + blog.review(comment));
        }
        System.out.println("Forum");
        for (Comment comment : comments) {
            System.out.println("  " + comment.author() + ": " + forum.review(comment));
        }
    }
}
