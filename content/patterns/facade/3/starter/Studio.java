public class Studio {

    private final SoundTool soundTool = new SoundTool();
    private final Transcriber transcriber = new Transcriber();
    private final Feed feed = new Feed();

    public void release(String title, int minutes) {
        String sound;
        try {
            sound = soundTool.makeLouder(title, minutes);
        } catch (IllegalArgumentException problem) {
            System.out.println(title + ": not published, " + problem.getMessage());
            return;
        }
        String transcript = transcriber.transcribe(title);
        int code = feed.add(sound, transcript);
        if (code == 1) {
            System.out.println(title + ": not published, it is already in the feed");
            return;
        }
        System.out.println(title + ": published");
    }
}
