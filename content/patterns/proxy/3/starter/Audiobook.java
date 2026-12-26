import java.util.List;

public class Audiobook {

    private final List<Chapter> chapters;

    public Audiobook(List<Chapter> chapters) {
        this.chapters = chapters;
    }

    public void showContents() {
        for (int i = 0; i < chapters.size(); i++) {
            System.out.println((i + 1) + ". " + chapters.get(i).title());
        }
    }

    public void play(int number) {
        chapters.get(number - 1).play();
    }
}
