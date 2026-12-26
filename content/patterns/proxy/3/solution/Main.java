import java.util.List;

public class Main {

    public static void main(String[] args) {
        Audiobook book = new Audiobook(List.of(
                new LazyChapter("The storm"),
                new LazyChapter("The island"),
                new LazyChapter("The way home")));

        book.showContents();
        book.play(2);
        book.play(2);
    }
}
