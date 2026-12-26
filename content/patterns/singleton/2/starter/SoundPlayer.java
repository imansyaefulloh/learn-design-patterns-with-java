public class SoundPlayer {

    private final Settings settings = new Settings();

    public void play(String song) {
        System.out.println("Playing " + song + " at volume " + settings.getVolume());
    }
}
