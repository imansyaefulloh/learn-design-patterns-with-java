public class Transcriber {

    /** Returns null if nobody is speaking. */
    public String transcribe(String title) {
        return title.contains("silence") ? null : title + ".txt";
    }
}
