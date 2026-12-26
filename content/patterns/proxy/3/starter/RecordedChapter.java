public class RecordedChapter implements Chapter {

    private final String title;

    public RecordedChapter(String title) {
        this.title = title;
        System.out.println("(Downloading \"" + title + "\"...)");
    }

    @Override
    public String title() {
        return title;
    }

    @Override
    public void play() {
        System.out.println("Playing \"" + title + "\"");
    }
}
