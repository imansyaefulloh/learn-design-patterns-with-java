import java.util.List;

public class Main {

    public static void main(String[] args) {
        Audiobook book = new Audiobook(List.of(
                new RecordedChapter("The storm"),
                new RecordedChapter("The island"),
                new RecordedChapter("The way home")));

        book.showContents();
        book.play(2);
        book.play(2);
    }
}
