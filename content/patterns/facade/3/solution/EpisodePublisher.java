/** Publishes an episode, and explains every failure in the same way. */
public class EpisodePublisher {

    private final SoundTool soundTool = new SoundTool();
    private final Transcriber transcriber = new Transcriber();
    private final Feed feed = new Feed();

    public Result publish(String title, int minutes) {
        String sound;
        try {
            sound = soundTool.makeLouder(title, minutes);
        } catch (IllegalArgumentException problem) {
            return failed(title, problem.getMessage());
        }

        String transcript = transcriber.transcribe(title);
        if (transcript == null) {
            return failed(title, "nobody is speaking");
        }

        if (feed.add(sound, transcript) != 0) {
            return failed(title, "it is already in the feed");
        }
        return new Result(true, title + ": published");
    }

    private Result failed(String title, String reason) {
        return new Result(false, title + ": not published, " + reason);
    }
}
