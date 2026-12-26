/** Stands in for a chapter, and downloads it when somebody wants to hear it. */
public class LazyChapter implements Chapter {

    private final String title;
    private RecordedChapter chapter;

    public LazyChapter(String title) {
        this.title = title;
    }

    @Override
    public String title() {
        return title;
    }

    @Override
    public void play() {
        if (chapter == null) {
            chapter = new RecordedChapter(title);
        }
        chapter.play();
    }
}
