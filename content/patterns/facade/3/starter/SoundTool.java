public class SoundTool {

    /** Throws an exception if there is nothing to work on. */
    public String makeLouder(String title, int minutes) {
        if (minutes == 0) {
            throw new IllegalArgumentException("empty recording");
        }
        return title + ".mp3";
    }
}
